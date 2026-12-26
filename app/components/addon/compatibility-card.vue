<template>
	<h2>Compatibility</h2>
	<span class="h5">Supported Packs</span>
	<div class="addon-chips">
		<pack-chip v-for="pack in options.packs" :key="pack" :pack="pack" link />
	</div>
	<span class="h5 mt-3">Add-on Tags</span>
	<div class="addon-chips">
		<v-chip v-for="tag in options.tags" :key="tag" class="accent-textured">
			{{ tag }}
		</v-chip>
	</div>
	<template v-if="options.tags.includes('OptiFine')">
		<span class="h5 mt-3">Dependencies</span>
		<profile-card src="/image/addons/optifine.png">
			Requires
			<nuxt-link to="https://optifine.net/downloads" target="_blank">OptiFine</nuxt-link> or an
			<nuxt-link to="https://optifine.alternatives.lambdaurora.dev/" target="_blank">
				equivalent mod
			</nuxt-link>
		</profile-card>
	</template>
</template>

<script>
import ProfileCard from "~/components/lib/profile-card.vue";
import PackChip from "~/components/lib/pack-chip.vue";

export default defineNuxtComponent({
	name: "compatibility-card",
	components: {
		PackChip,
		ProfileCard,
	},
	props: {
		options: {
			type: Object,
			required: true,
		},
	},
});
</script>

<style scoped lang="scss">
.addon-chips {
	display: flex;
	flex-flow: row wrap;
	gap: 1ch;
}
</style>
