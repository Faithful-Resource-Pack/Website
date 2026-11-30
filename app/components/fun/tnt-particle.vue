<template>
	<img
		v-if="isValidFrame"
		class="tnt-particle"
		:src="`/image/404/explosion_${frame - offset}.png`"
		:style="{
			left: `${x}px`,
			top: `${y}px`,
			width: `${size}px`,
			height: `${size}px`,
			filter: `brightness(${1 - darkness})`,
		}"
		:alt="`TNT Explosion Particle`"
	/>
</template>

<script>
export default defineNuxtComponent({
	name: "tnt-particle",
	props: {
		frame: {
			type: Number,
			required: true,
		},
		x: {
			type: Number,
			required: true,
		},
		y: {
			type: Number,
			required: true,
		},
		size: {
			type: Number,
			required: true,
		},
		offset: {
			type: Number,
			required: true,
		},
		darkness: {
			type: Number,
			required: true,
		},
	},
	computed: {
		isValidFrame() {
			// make sure we haven't overshot or aren't even ready to start
			return this.frame - this.offset >= 0 && this.frame - this.offset < 16;
		},
	},
});
</script>

<style scoped lang="scss">
.tnt-particle {
	position: absolute;
	image-rendering: pixelated;
	z-index: 996;
}
</style>
