/* eslint-disable @typescript-eslint/no-require-imports */

function trimTrailingSlash(value) {
	return String(value || '')
		.trim()
		.replace(/\/+$/, '');
}

function validReturnUrl(value, environment) {
	if (/^https:\/\//.test(value)) {
		return true;
	}

	return (
		environment === 'sandbox' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?:\/|$)/.test(value)
	);
}

function paymentHasExpired(payment) {
	var expiresAt = Date.parse(String(payment.get('expires_at') || ''));
	return Number.isFinite(expiresAt) && expiresAt <= Date.now();
}

// Duitku stops accepting payment once an invoice expires. If the gateway
// still has no record of an order well past that deadline, nothing can be
// paid on it and the reservation is final. Without a reference the invoice
// was never created, so a short grace suffices. With a reference it existed
// once (e.g. legacy POP invoices the gateway later purged), so wait days.
// A later paid callback still upgrades a failed payment.
var NOT_FOUND_GRACE_MS = 30 * 60 * 1000;
var NOT_FOUND_WITH_REFERENCE_GRACE_MS = 7 * 24 * 60 * 60 * 1000;

function gatewayLostInvoice(payment) {
	var grace = payment.getString('provider_reference')
		? NOT_FOUND_WITH_REFERENCE_GRACE_MS
		: NOT_FOUND_GRACE_MS;
	var expiresAt = Date.parse(String(payment.get('expires_at') || ''));
	return Number.isFinite(expiresAt) && expiresAt + grace <= Date.now();
}

function getConfig() {
	var environment = String($os.getenv('DUITKU_ENV') || 'sandbox')
		.trim()
		.toLowerCase();
	var expectedApiUrl =
		environment === 'production'
			? 'https://passport.duitku.com/webapi/api/merchant'
			: 'https://sandbox.duitku.com/webapi/api/merchant';
	var apiUrl = trimTrailingSlash($os.getenv('DUITKU_API_URL')) || expectedApiUrl;
	var callbackUrl = String($os.getenv('DUITKU_CALLBACK_URL') || '').trim();
	var returnUrl = String($os.getenv('DUITKU_RETURN_URL') || '').trim();
	var expiryMinutes = 10;
	var price = Math.floor(Number($os.getenv('WEDEZ_PRO_PRICE')) || 50000);

	if (environment !== 'sandbox' && environment !== 'production') {
		throw new ApiError(503, 'Environment Duitku harus sandbox atau production.');
	}

	if (apiUrl !== expectedApiUrl) {
		throw new ApiError(
			503,
			'DUITKU_API_URL untuk ' + environment + ' harus ' + expectedApiUrl + '.'
		);
	}

	if (!/^https:\/\//.test(callbackUrl)) {
		throw new ApiError(503, 'Callback URL Duitku harus menggunakan HTTPS.');
	}

	if (!validReturnUrl(returnUrl, environment)) {
		throw new ApiError(503, 'Return URL Duitku tidak valid.');
	}

	if (price < 1000) {
		throw new ApiError(503, 'Harga paket Pro belum dikonfigurasi dengan benar.');
	}

	var merchantCode = String($os.getenv('DUITKU_MERCHANT_CODE') || '').trim();
	var apiKey = String($os.getenv('DUITKU_API_KEY') || '').trim();

	if (!merchantCode || !apiKey) {
		throw new ApiError(503, 'Kredensial Duitku belum dikonfigurasi.');
	}

	return {
		environment: environment,
		merchantCode: merchantCode,
		apiKey: apiKey,
		apiUrl: apiUrl,
		callbackUrl: callbackUrl,
		returnUrl: returnUrl,
		expiryMinutes: expiryMinutes,
		price: price
	};
}

function sendDuitkuRequest(app, request, action) {
	var response;

	try {
		response = $http.send(request);
	} catch (error) {
		app.logger().error('Duitku request failed', 'action', action, 'error', error);
		throw new ApiError(502, 'Tidak dapat terhubung ke layanan pembayaran.');
	}

	if (response.statusCode < 200 || response.statusCode >= 300) {
		var statusMessage =
			response.json && response.json.statusMessage
				? String(response.json.statusMessage)
				: response.json && response.json.Message
					? String(response.json.Message)
					: '';

		if (
			action === 'check-transaction' &&
			response.statusCode === 404 &&
			/^transaction not found$/i.test(statusMessage.trim())
		) {
			return { transactionNotStarted: true };
		}

		app
			.logger()
			.error(
				'Duitku rejected request',
				'action',
				action,
				'status',
				response.statusCode,
				'message',
				statusMessage
			);

		// A 4xx answer to an inquiry means Duitku refused to create the invoice
		// (inactive channel, amount limits, credentials). Unlike timeouts and
		// 5xx errors, no charge can exist, so the caller may release the lock.
		if (action === 'create-invoice' && response.statusCode >= 400 && response.statusCode < 500) {
			return {
				gatewayRejected: true,
				credentialsRejected: response.statusCode === 401 || response.statusCode === 403
			};
		}

		if (response.statusCode === 401 || response.statusCode === 403) {
			throw new ApiError(502, 'Kredensial Duitku ditolak. Periksa Merchant Code dan API key.');
		}

		throw new ApiError(502, 'Duitku tidak dapat memproses pembayaran saat ini.');
	}

	return response.json || {};
}

function createInvoice(app, config, invoice) {
	invoice.merchantCode = config.merchantCode;
	invoice.signature = $security.hs256(
		config.merchantCode + invoice.merchantOrderId + invoice.paymentAmount,
		config.apiKey
	);

	return sendDuitkuRequest(
		app,
		{
			url: config.apiUrl + '/v2/inquiry',
			method: 'POST',
			timeout: 20,
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json'
			},
			body: JSON.stringify(invoice)
		},
		'create-invoice'
	);
}

function paymentKind(code) {
	if (['SP', 'NQ', 'SQ'].indexOf(code) >= 0) return 'qris';
	if (
		['BC', 'M2', 'VA', 'I1', 'B1', 'BT', 'A1', 'AG', 'NC', 'BR', 'S1', 'DM', 'BV'].indexOf(code) >=
		0
	)
		return 'va';
	return '';
}

function getPaymentMethods(app, config, amount) {
	// Duitku expects a wall-clock datetime; use WIB independent of the server timezone.
	var datetime = new Date(Date.now() + 7 * 60 * 60 * 1000)
		.toISOString()
		.slice(0, 19)
		.replace('T', ' ');
	var response = sendDuitkuRequest(
		app,
		{
			url: config.apiUrl + '/paymentmethod/getpaymentmethod',
			method: 'POST',
			timeout: 20,
			headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
			body: JSON.stringify({
				merchantcode: config.merchantCode,
				amount: amount,
				datetime: datetime,
				signature: $security.hs256(config.merchantCode + amount + datetime, config.apiKey)
			})
		},
		'payment-methods'
	);
	if (response.responseCode !== '00' || !Array.isArray(response.paymentFee))
		throw new ApiError(502, 'Metode pembayaran belum dapat dimuat. Silakan coba lagi.');
	var seen = {};
	return response.paymentFee
		.filter(function (method) {
			var code = String(method.paymentMethod || '');
			var fee = Number(method.totalFee);
			if (
				!paymentKind(code) ||
				seen[code] ||
				method.totalFee === null ||
				method.totalFee === '' ||
				!Number.isSafeInteger(fee) ||
				fee < 0 ||
				!String(method.paymentName || '').trim()
			)
				return false;
			seen[code] = true;
			return true;
		})
		.map(function (method) {
			return {
				code: String(method.paymentMethod),
				name: String(method.paymentName),
				kind: paymentKind(method.paymentMethod),
				fee: Number(method.totalFee)
			};
		});
}

function checkTransaction(app, config, merchantOrderId, expectedAmount) {
	var signature = $security.hs256(config.merchantCode + merchantOrderId, config.apiKey);
	var response = sendDuitkuRequest(
		app,
		{
			url: config.apiUrl + '/transactionStatus',
			method: 'POST',
			timeout: 20,
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({
				merchantCode: config.merchantCode,
				merchantOrderId: merchantOrderId,
				signature: signature
			})
		},
		'check-transaction'
	);

	if (response.transactionNotStarted) {
		return {
			merchantOrderId: merchantOrderId,
			reference: '',
			amount: expectedAmount,
			statusCode: '01',
			statusMessage: 'PENDING',
			notFound: true
		};
	}

	return response;
}

function getWeddingForAuth(event) {
	var weddingId = String(event.auth.get('wedding_id') || '');

	if (!event.auth.getBool('verified')) {
		throw new ForbiddenError('Verifikasi email terlebih dahulu.');
	}

	if (!weddingId) {
		throw new NotFoundError('Wedding untuk akun ini tidak ditemukan.');
	}

	var wedding = event.app.findRecordById('weddings', weddingId);
	if (wedding.getString('owner') !== event.auth.id)
		throw new ForbiddenError('Undangan bukan milik akun ini.');
	return wedding;
}

function applyPaymentStatus(app, payment, status, reference) {
	var paymentId = payment.id;

	app.runInTransaction(function (txApp) {
		var currentPayment = txApp.findRecordById('payments', paymentId);
		var currentStatus = String(currentPayment.get('status') || 'pending');
		var nextStatus = status;

		if (currentStatus === 'paid' || (currentStatus !== 'pending' && status === 'pending')) {
			nextStatus = currentStatus;
		}

		if (reference && !String(currentPayment.get('provider_reference') || '')) {
			currentPayment.set('provider_reference', reference);
		}

		if (nextStatus !== currentStatus) {
			currentPayment.set('status', nextStatus);
		}

		if (nextStatus === 'paid' && !String(currentPayment.get('paid_at') || '')) {
			currentPayment.set('paid_at', new Date().toISOString());
		}
		if (nextStatus !== 'pending') currentPayment.set('checkout_lock', '');

		txApp.save(currentPayment);

		if (nextStatus === 'paid') {
			// Account deletion can detach the wedding after this request loads
			// the payment. Always use the record re-read inside the transaction.
			var weddingId = currentPayment.getString('wedding');
			if (weddingId) {
				var wedding = txApp.findRecordById('weddings', weddingId);
				if (String(wedding.get('plan_tier') || '') !== 'pro') {
					wedding.set('plan_tier', 'pro');
					txApp.save(wedding);
				}
			}
			// Both callback and status polling use this atomic, idempotent path.
			var affiliate = require(__hooks + '/affiliate_helpers.js');
			affiliate.creditCommission(txApp, currentPayment);
		}
	});

	return String(app.findRecordById('payments', paymentId).get('status') || status);
}

function syncPaymentFromStatus(app, payment, response) {
	var merchantOrderId = String(response.merchantOrderId || '');
	var expectedOrderId = String(payment.get('provider_transaction_id') || '');
	var receivedAmount = Number(response.amount);
	var expectedAmount = Number(payment.get('amount'));
	var expectedReference = payment.getString('provider_reference');

	if (
		!merchantOrderId ||
		merchantOrderId !== expectedOrderId ||
		receivedAmount !== expectedAmount ||
		(expectedReference && response.reference && expectedReference !== String(response.reference))
	) {
		throw new BadRequestError('Data pembayaran Duitku tidak sesuai.');
	}

	var statusCode = String(response.statusCode || '');
	var status = statusCode === '00' ? 'paid' : statusCode === '02' ? 'failed' : 'pending';

	if (status === 'pending' && response.notFound === true && gatewayLostInvoice(payment)) {
		status = 'failed';
	}

	return applyPaymentStatus(app, payment, status, String(response.reference || ''));
}

function reconcilePayment(app, config, payment) {
	var claimed = false;
	var paymentId = payment.id;
	app.runInTransaction(function (txApp) {
		payment = txApp.findRecordById('payments', paymentId);
		var status = payment.getString('status');
		if (status !== 'pending' && status !== 'expired') return;
		if (Date.parse(payment.getString('status_check_after')) > Date.now()) return;
		// Longer than the 20-second HTTP timeout. Never hold a DB transaction
		// while calling the gateway; another request reads the cached DB status.
		payment.set('status_check_after', new Date(Date.now() + 60000).toISOString());
		txApp.save(payment);
		claimed = true;
	});
	if (!claimed) return payment;
	try {
		var transaction = checkTransaction(
			app,
			config,
			payment.getString('provider_transaction_id'),
			payment.getInt('amount')
		);
		syncPaymentFromStatus(app, payment, transaction);
		app.runInTransaction(function (txApp) {
			var current = txApp.findRecordById('payments', paymentId);
			current.set('status_check_failures', 0);
			current.set('status_check_after', new Date(Date.now() + 60000).toISOString());
			txApp.save(current);
		});
	} catch (error) {
		app.runInTransaction(function (txApp) {
			var current = txApp.findRecordById('payments', paymentId);
			var failures = Math.min(current.getInt('status_check_failures') + 1, 5);
			current.set('status_check_failures', failures);
			current.set(
				'status_check_after',
				new Date(Date.now() + Math.min(60000 * Math.pow(2, failures - 1), 900000)).toISOString()
			);
			txApp.save(current);
		});
		throw error;
	}
	// A local deadline or a gateway pending response cannot prove non-payment.
	// Only a final gateway result, or "not found" long after expiry (see
	// gatewayLostInvoice), releases the reservation.
	return app.findRecordById('payments', paymentId);
}

function paymentResponse(app, weddingId, payment) {
	var config = getConfig();
	var wedding = app.findRecordById('weddings', weddingId);
	var status = payment ? String(payment.get('status') || 'pending') : 'idle';
	// Older releases persisted a local timeout as "expired". These invoices
	// remain unresolved until the gateway confirms success or failure.
	if (status === 'expired') status = 'pending';

	if (String(wedding.get('plan_tier') || '') === 'pro') {
		status = 'paid';
	}

	return {
		plan_tier: String(wedding.get('plan_tier') || 'free'),
		environment: config.environment,
		server_time: new Date().toISOString(),
		payment: payment
			? {
					id: payment.id,
					status: status,
					amount: Number(payment.get('amount')),
					original_amount: Number(payment.get('original_amount')) || Number(payment.get('amount')),
					discount_amount: Number(payment.get('discount_amount')),
					coupon_code: String(payment.get('coupon_code') || ''),
					currency: String(payment.get('currency') || 'IDR'),
					expires_at: String(payment.get('expires_at') || ''),
					order_id: payment.getString('provider_transaction_id'),
					method: payment.getString('payment_method'),
					method_name: payment.getString('payment_method_name'),
					kind: payment.getString('payment_kind'),
					fee: payment.getInt('payment_fee'),
					total: payment.getInt('amount') + payment.getInt('payment_fee'),
					va_number: status === 'pending' ? payment.getString('va_number') : '',
					qr_string: status === 'pending' ? payment.getString('qr_string') : '',
					checkout_url: status === 'pending' ? String(payment.get('checkout_url') || '') : ''
				}
			: {
					id: '',
					status: status,
					amount: config.price,
					original_amount: config.price,
					discount_amount: 0,
					coupon_code: '',
					currency: 'IDR',
					expires_at: '',
					order_id: '',
					method: '',
					method_name: '',
					kind: '',
					fee: 0,
					total: config.price,
					va_number: '',
					qr_string: '',
					checkout_url: ''
				}
	};
}

module.exports = {
	applyPaymentStatus: applyPaymentStatus,
	checkTransaction: checkTransaction,
	createInvoice: createInvoice,
	getConfig: getConfig,
	getPaymentMethods: getPaymentMethods,
	paymentKind: paymentKind,
	getWeddingForAuth: getWeddingForAuth,
	paymentHasExpired: paymentHasExpired,
	paymentResponse: paymentResponse,
	reconcilePayment: reconcilePayment,
	syncPaymentFromStatus: syncPaymentFromStatus
};
