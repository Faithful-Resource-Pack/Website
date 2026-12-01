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
			<br />
			<div ref="animationContainer" class="animation-container">
				<animated-tnt v-model:visible="tntVisible" @explode="boom" />
				<tnt-particle
					v-for="(particle, i) in particles"
					:key="i"
					v-bind="particle"
					:frame="explosionFrame"
				/>
				<img
					v-show="diamondVisible"
					class="diamond"
					src="https://api.faithfulpack.net/v2/textures/1484/url/faithful_32x/latest"
					alt="Diamond"
					@click="reset"
				/>
			</div>
		</nuxt-layout>
	</div>
</template>

<script>
import AnimatedTnt from "~/components/fun/animated-tnt.vue";
import TntParticle from "~/components/fun/tnt-particle.vue";

import settings from "../public/data/error.json";

export default defineNuxtComponent({
	components: {
		AnimatedTnt,
		TntParticle,
	},
	data() {
		return {
			tntVisible: true,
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
			await this.animateParticles();
			await this.animateDiamond();
			return this.reset();
		},
		async animateParticles() {
			// new particles on every run so it looks more random
			const container = this.$refs.animationContainer;
			this.particles = Array.from({ length: settings.particles.amount }, () =>
				this.createParticle(container.clientWidth, container.clientHeight),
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
			// centered within safe area (plus clamp width to screen width)
			const safeX = Math.min(width / 2, settings.particles.safe_area.x / 2);
			const safeY = settings.particles.safe_area.y / 2;

			const x = width / 2 + randf(-safeX, safeX);
			const y = height / 2 + randf(-safeY, safeY);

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
		reset() {
			this.tntVisible = true;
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
}

.diamond {
	image-rendering: pixelated;
	width: $sprite-size;
	height: $sprite-size;
	cursor: pointer;
	filter: drop-shadow($shadow-image);
}
</style>
