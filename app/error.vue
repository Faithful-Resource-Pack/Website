<template>
	<!-- theme class must be outside the layout so it encapsulates the navbar/footer -->
	<div class="error-theme">
		<!-- inherit dark theme since the error background is dark (text colors can be reused) -->
		<nuxt-layout name="default" override-theme="dark">
			<div class="text-center body-text">
				<h1 class="mt-5">Are you lost in The End?</h1>
				<p>
					Unfortunately, the page you requested doesn't exist!
					<br />
					Try checking your spelling or going to the <nuxt-link to="/">main page</nuxt-link> to find
					what you were looking for.
				</p>
			</div>
			<div ref="animationContainer" class="animation-container">
				<div
					:class="['tnt-container', { 'tnt-flashing': tntFlashing }]"
					:style="{ transform: `translate(${tntOffset.x}px, ${tntOffset.y}px)` }"
				>
					<img
						v-show="tntVisible"
						:class="['tnt', { 'tnt-exploding': isExploding }]"
						src="https://api.faithfulpack.net/v2/textures/765/url/faithful_32x/latest"
						alt="TNT Block"
						:style="{ transform: `scale(${tntScale})` }"
						@click="boom"
					/>
				</div>
				<img
					v-show="diamondVisible"
					class="diamond"
					src="https://api.faithfulpack.net/v2/textures/1484/url/faithful_32x/latest"
					alt="Diamond"
				/>
				<template v-for="({ x, y, size, offset, darkness }, i) in particles" :key="i">
					<img
						v-if="isValidParticleFrame(offset)"
						class="particle"
						:src="`/image/404/explosion_${explosionFrame - offset}.png`"
						:style="{
							left: `${x}px`,
							top: `${y}px`,
							width: `${size}px`,
							height: `${size}px`,
							filter: `brightness(${1 - darkness})`,
						}"
						:alt="`TNT Explosion Particle ${i}`"
					/>
				</template>
			</div>
		</nuxt-layout>
	</div>
</template>

<script>
import settings from "../public/data/error.json";

export default defineNuxtComponent({
	data() {
		return {
			isExploding: false,
			tntFlashing: false,
			tntVisible: true,
			tntScale: 1,
			tntOffset: { x: 0, y: 0 },
			diamondVisible: false,
			particles: [],
			explosionFrame: 0,
		};
	},
	head() {
		return {
			title: "404 - Faithful",
			// preload explosion frames since nothing loads otherwise
			link: Array.from(
				{ length: settings.particles.frame_count },
				(_, i) => `/image/404/explosion_${i}.png`,
			).map((href) => ({ rel: "preload", type: "image/png", as: "image", href })),
		};
	},
	methods: {
		async boom() {
			if (this.isExploding) return;

			// set it first to prevent spamming the tnt breaking things
			this.isExploding = true;
			await this.flashTNT();
			await this.animateParticles();
			await this.animateDiamond();
			return this.reset();
		},
		async flashTNT() {
			this.offsetTNT();
			const totalFlashes = settings.times.tnt_flash_time / settings.times.tnt_flash_delay;
			for (let i = 0; i < totalFlashes; ++i) {
				this.tntFlashing = i % 2 === 0;
				if (i === settings.tnt.blinks_until_grow) this.growTNT(totalFlashes - i);
				await sleep(settings.times.tnt_flash_delay);
			}
			this.tntVisible = false;
		},
		async offsetTNT() {
			this.tntOffset.x = randf(-settings.tnt.max_offset, settings.tnt.max_offset);
			this.tntOffset.y = randf(-settings.tnt.max_offset, settings.tnt.max_offset);
			console.log(this.tntOffset);
		},
		async growTNT(leftIterations) {
			const scaledIterations =
				(leftIterations * settings.times.tnt_flash_delay) / settings.times.tnt_expand_delay;
			for (let i = 0; i < scaledIterations; ++i) {
				this.tntScale += settings.tnt.scale_increment;
				await sleep(settings.times.tnt_expand_delay);
			}
		},
		async animateParticles() {
			// new particles on every run so it looks more random
			const width = this.$refs.animationContainer.clientWidth;
			this.particles = Array.from({ length: settings.particles.amount }, () =>
				this.createParticle(width, 128),
			);

			// overcount so every possible particle has a chance to finish before resolving
			const maxFrames = settings.particles.frame_count + settings.particles.max_frame_offset;

			for (let i = 0; i < maxFrames; ++i) {
				await sleep(settings.times.particle_frame_delay);
				this.explosionFrame = i;

				// by default nuxt batches the updates together which ruins the animation
				this.$forceUpdate();
			}
		},
		async animateDiamond() {
			this.diamondVisible = true;
			await sleep(settings.times.diamond_visible_time);
		},
		createParticle(width, height) {
			// clamp slightly towards the center (prevents particles at far edge of screen)
			const x = width / 2 + randf(-settings.particles.safe_area, settings.particles.safe_area);
			const y = randf(0, height);
			const size = randint(settings.particles.size.min, settings.particles.size.max);

			return {
				// center the particle on the chosen coordinate instead of on the top left
				x: Math.floor(x - size / 2),
				y: Math.floor(y - size / 2),
				size,
				offset: randint(0, settings.particles.max_frame_offset),
				darkness: randf(0, settings.particles.max_darkness),
			};
		},
		isValidParticleFrame(offset) {
			// make sure we haven't overshot or aren't even ready to start
			return this.explosionFrame - offset >= 0 && this.explosionFrame - offset < 16;
		},
		reset() {
			this.isExploding = false;
			this.tntVisible = true;
			this.tntScale = 1;
			this.tntOffset = { x: 0, y: 0 };
			this.diamondVisible = false;
			this.particles = [];
			this.explosionFrame = 0;
		},
	},
});
</script>

<style scoped lang="scss">
@use "~/assets/css/variables" as *;

$sprite-size: 128px;

.animation-container {
	position: relative;
	display: flex;
	flex-flow: column nowrap;
	align-items: center;
	justify-content: center;
	height: $sprite-size;
	margin-top: calc($padding-container * 4);
}

.tnt-container {
	position: relative;
	transition: transform 0.25s ease;
}

// white overlay layer (looks better than trying to work with css filters)
.tnt-container.tnt-flashing::after {
	position: absolute;
	content: "";
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(white, 0.75);
}

.tnt {
	image-rendering: pixelated;
	width: $sprite-size;
	height: $sprite-size;
	filter: drop-shadow($shadow-image);
}

// disable custom cursor when not actually usable
.tnt:not(.tnt-exploding) {
	cursor:
		url("https://api.faithfulpack.net/v2/textures/1521/url/faithful_32x/latest") 16 16,
		pointer;
}

.diamond {
	image-rendering: pixelated;
	width: $sprite-size;
	height: $sprite-size;
	filter: drop-shadow($shadow-image);
}
.particle {
	position: absolute;
	image-rendering: pixelated;
}
</style>
