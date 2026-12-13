<!-- A lit taper candle in a brass dish; the flame flickers with transform/opacity only. -->
<span class="nc" aria-hidden="true">
	<span class="nc-glow"></span>
	<span class="nc-flame"><span class="nc-core"></span></span>
	<span class="nc-wick"></span>
	<span class="nc-wax"></span>
	<span class="nc-dish"></span>
</span>

<style>
	.nc {
		position: absolute;
		top: -3.4rem;
		left: 50%;
		width: 3.4rem;
		height: 5.6rem;
		transform: translateX(-50%);
		pointer-events: none;
	}
	.nc-glow {
		position: absolute;
		left: 50%;
		top: -1.6rem;
		width: 9rem;
		height: 9rem;
		margin-left: -4.5rem;
		border-radius: 50%;
		background: radial-gradient(
			circle,
			rgb(255 200 120 / 0.38),
			rgb(255 170 90 / 0.12) 40%,
			transparent 68%
		);
		animation: nc-glow 3.2s ease-in-out infinite alternate;
	}
	.nc-flame {
		position: absolute;
		left: 50%;
		top: 0.15rem;
		width: 0.72rem;
		height: 1.5rem;
		margin-left: -0.36rem;
		border-radius: 50% 50% 46% 46% / 66% 66% 34% 34%;
		background: radial-gradient(
			ellipse at 50% 72%,
			#fff8dc 0 22%,
			#ffd27a 45%,
			#f08a2c 75%,
			rgb(200 80 20 / 0)
		);
		transform-origin: 50% 90%;
		animation: nc-flicker 1.7s ease-in-out infinite alternate;
		filter: drop-shadow(0 0 6px rgb(255 190 100 / 0.9));
	}
	.nc-core {
		position: absolute;
		left: 50%;
		bottom: 0.12rem;
		width: 0.26rem;
		height: 0.5rem;
		margin-left: -0.13rem;
		border-radius: 50%;
		background: rgb(80 110 200 / 0.55);
	}
	.nc-wick {
		position: absolute;
		left: 50%;
		top: 1.5rem;
		width: 2px;
		height: 0.4rem;
		margin-left: -1px;
		background: #2a1a10;
	}
	.nc-wax {
		position: absolute;
		left: 50%;
		top: 1.85rem;
		width: 1.05rem;
		height: 2.9rem;
		margin-left: -0.525rem;
		border-radius: 0.3rem 0.3rem 0 0;
		background: linear-gradient(90deg, #b9a688, #f7efe0 35%, #e6d9c2 60%, #8f7d62);
		box-shadow: inset 0 0.35rem 0.4rem -0.2rem rgb(255 220 160 / 0.8);
	}
	.nc-dish {
		position: absolute;
		left: 50%;
		bottom: 0.1rem;
		width: 3rem;
		height: 0.75rem;
		margin-left: -1.5rem;
		border-radius: 50%;
		background: radial-gradient(ellipse at 40% 30%, #f6dea0, #b8893c 55%, #5e4116);
		box-shadow: 0 6px 12px rgb(0 0 0 / 0.6);
	}
	@keyframes nc-flicker {
		0% {
			transform: scale(1, 1) rotate(-2deg);
			opacity: 0.95;
		}
		35% {
			transform: scale(0.94, 1.08) rotate(1.5deg);
		}
		70% {
			transform: scale(1.04, 0.95) rotate(-1deg);
			opacity: 1;
		}
		100% {
			transform: scale(0.97, 1.04) rotate(2deg);
			opacity: 0.9;
		}
	}
	@keyframes nc-glow {
		from {
			opacity: 0.75;
			transform: scale(0.96);
		}
		to {
			opacity: 1;
			transform: scale(1.04);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.nc-flame,
		.nc-glow {
			animation: none;
		}
	}
</style>
