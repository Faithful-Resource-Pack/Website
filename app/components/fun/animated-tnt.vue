<template>
	<div
		:class="['tnt-container', { 'tnt-flashing': isFlashing }]"
		:style="{ transform: `translate(${offset.x}px, ${offset.y}px)` }"
	>
		<img
			v-show="visible"
			:class="['tnt', { 'tnt-exploding': isExploding }]"
			src="https://api.faithfulpack.net/v2/textures/765/url/faithful_32x/latest"
			alt="TNT Block"
			:style="{ transform: `scale(${scale})` }"
			@click="onClick"
		/>
	</div>
</template>

<script>
import settings from "../../../public/data/error.json";

export default defineNuxtComponent({
	name: "animated-tnt",
	props: {
		visible: {
			type: Boolean,
			required: false,
			default: true,
		},
	},
	emits: ["update:visible", "explode"],
	data() {
		return {
			isExploding: false,
			isFlashing: false,
			scale: 1,
			offset: { x: 0, y: 0 },
		};
	},
	methods: {
		async onClick() {
			// make sure you can't spam it
			if (this.isExploding) return;

			this.isExploding = true;
			await this.animate();

			// hide tnt (exploded) and start rest of animation
			this.$emit("update:visible", false);
			this.reset();
			this.$emit("explode");
		},
		async animate() {
			this.applyOffset();
			const totalFlashes = settings.times.tnt_flash_time / settings.times.tnt_flash_delay;
			for (let i = 0; i < totalFlashes; ++i) {
				this.isFlashing = i % 2 === 0;
				if (i === settings.tnt.blinks_until_grow) this.startExpand(totalFlashes - i);
				await sleep(settings.times.tnt_flash_delay);
			}
		},
		async applyOffset() {
			this.offset.x = randf(-settings.tnt.max_offset.x, settings.tnt.max_offset.x);
			this.offset.y = randf(-settings.tnt.max_offset.y, settings.tnt.max_offset.y);
		},
		async startExpand(leftIterations) {
			const scaledIterations =
				(leftIterations * settings.times.tnt_flash_delay) / settings.times.tnt_expand_delay;
			for (let i = 0; i < scaledIterations; ++i) {
				this.scale += settings.tnt.scale_multiplier;
				await sleep(settings.times.tnt_expand_delay);
			}
		},
		reset() {
			this.isExploding = false;
			this.isFlashing = false;
			this.scale = 1;
			this.offset = { x: 0, y: 0 };
		},
	},
});
</script>

<style scoped lang="scss">
@use "~/assets/css/variables" as *;

$sprite-size: 128px;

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
</style>
