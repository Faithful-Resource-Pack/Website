<template>
	<v-chip
		class="accent-textured"
		:style="{ color: chip.color }"
		:prepend-icon="chip.icon"
		:to="link ? chip.to : undefined"
		v-bind="$attrs"
	>
		<template v-if="!canDirectlyPrepend" #prepend>
			<media-icon class="mr-1 ml-n1" :icon="chip.icon" :color="chip.color" />
		</template>
		<span>{{ chip.name }}</span>
	</v-chip>
</template>

<script>
import MediaIcon from "./media-icon.vue";

import projects from "../../../public/data/projects.json";

export default defineNuxtComponent({
	name: "custom-chip",
	components: {
		MediaIcon,
	},
	props: {
		pack: {
			type: String,
			required: true,
		},
		link: {
			type: Boolean,
			required: false,
			default: false,
		},
	},
	data() {
		return {
			// this should really be merged into the pack api
			data: projects.reduce((acc, { id, name, color, to }) => {
				acc[id] = { color, name, to, icon: "faithful" };
				return acc;
			}, {}),
		};
	},
	computed: {
		chip() {
			return this.data[this.pack];
		},
		canDirectlyPrepend() {
			return this.chip.icon.startsWith("mdi-");
		},
	},
});
</script>
