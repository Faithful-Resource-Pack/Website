<template>
	<h1 class="title my-5 text-center">Download Faithful</h1>
	<div class="card d-flex flex-row">
		<div class="card-body">
			<h2>Select Pack</h2>
			<pack-selector v-model:select="selectedPack" v-model:hover="hoverPack" :packs />
			<div class="d-flex flex-column ga-3">
				<download-button
					v-for="(data, edition) in defaultDownloads"
					:key="edition"
					:edition
					:data
					:panel-open="versionSelectorOpen && edition === selectedEdition"
					@toggle="toggleVersionSelector"
				/>
			</div>
		</div>
		<div v-if="$vuetify.display.mdAndUp" class="right-panel-container">
			<pack-preview :packs :hover-pack :disabled="versionSelectorOpen" />
			<!-- reuses form component but it's a modal on mobile and fills the preview on desktop -->
			<version-selector
				v-if="versionSelectorOpen"
				:edition="selectedEdition"
				:versions="versions"
				@close="closeVersionSelector"
			/>
		</div>
	</div>

	<!-- attach to site container so themes work -->
	<v-dialog
		v-if="versionSelectorOpen && !$vuetify.display.mdAndUp"
		v-model="versionSelectorOpen"
		attach=".site-container"
	>
		<div class="card">
			<version-selector
				:edition="selectedEdition"
				:versions="versions"
				@close="closeVersionSelector"
			/>
		</div>
	</v-dialog>

	<div class="text-center mt-7">
		<p class="h5">
			Looking for a specific release or discontinued project?
			<nuxt-link to="/archive">Search the Faithful archive</nuxt-link>
		</p>
	</div>
</template>

<script>
import DownloadButton from "~/components/downloads/download-button.vue";
import PackPreview from "~/components/downloads/pack-preview.vue";
import PackSelector from "~/components/downloads/pack-selector.vue";
import VersionSelector from "~/components/downloads/version-selector.vue";

import projects from "../../../public/data/projects.json";

export default defineNuxtComponent({
	components: {
		PackSelector,
		PackPreview,
		DownloadButton,
		VersionSelector,
	},
	setup() {
		definePageMeta({
			name: "Downloads",
		});
	},
	async asyncData() {
		const downloadData = {};

		// flatMap into array of promises that each resolve one key in downloadData
		await Promise.all(
			projects.flatMap((project) => {
				// set up key order properly (this should really be refactored)
				downloadData[project.id] = {};
				for (const { edition } of project.downloads) downloadData[project.id][edition] = {};

				return project.downloads.map(async ({ edition, json }) => {
					const data = await import(`../../../public/data/downloads/${json}.json`)
						.then((res) => res.default)
						.catch((err) => console.error(err));
					if (data) downloadData[project.id][edition] = data;
				});
			}),
		);

		// after the promise.all everything has finished fetching into downloadData
		return { downloadData };
	},
	data() {
		return {
			packs: projects,
			selectedPack: "faithful_32x",
			hoverPack: "faithful_32x",
			selectedEdition: null,
		};
	},
	methods: {
		openVersionSelector(edition) {
			this.selectedEdition = edition;
		},
		closeVersionSelector() {
			this.selectedEdition = null;
		},
		toggleVersionSelector(edition, open) {
			return open ? this.closeVersionSelector() : this.openVersionSelector(edition);
		},
	},
	computed: {
		downloads() {
			const out = {};
			for (const [edition, versions] of Object.entries(this.downloadData[this.selectedPack])) {
				out[edition] ||= {};
				for (const [i, [version, [data]]] of Object.entries(versions).entries()) {
					out[edition][version] = {
						...data,
						to: data.links[0].to,
						version,
						latest: i === 0,
					};
				}
			}
			return out;
		},
		defaultDownloads() {
			return Object.entries(this.downloads).reduce((acc, [edition, versions]) => {
				acc[edition] = Object.values(versions)[0];
				acc[edition].count = Object.keys(versions).length;
				return acc;
			}, {});
		},
		versions() {
			if (!this.selectedEdition) return {};
			return this.downloads[this.selectedEdition];
		},
		versionSelectorOpen() {
			return this.selectedEdition !== null && Object.keys(this.versions).length > 1;
		},
	},
	watch: {
		selectedPack(newValue) {
			const pack = this.packs.find((p) => p.id === newValue);
			if (!pack || !pack.id) return;

			// for some reason nuxt's router snaps the page to the top when params are edited
			let route = `/downloads/${newValue}`;
			if (this.versionSelectorOpen) route += `?show=${this.selectedEdition}`;
			history.replaceState({}, null, route);
		},
		selectedEdition(newValue) {
			let route = `/downloads/${this.selectedPack}`;
			if (newValue) route += `?show=${newValue}`;
			history.replaceState({}, null, route);
		},
	},
	mounted() {
		const pack = this.$route.params.pack;
		const show = this.$route.query.show;
		const to = { params: { pack }, query: { show } };

		// allowed to have no show param, not allowed to have no pack
		if (pack && this.packs.some((p) => p.id === pack)) {
			this.selectedPack = pack;
			this.hoverPack = pack;
		} else to.params.pack = this.selectedPack;

		if (show) {
			if (Object.keys(this.downloads[show] || {})?.length) this.selectedEdition = show;
			else to.query.show = undefined;
		}

		this.$router.replace(to);
	},
});
</script>

<style scoped lang="scss">
@use "~/assets/css/variables.scss" as *;

.right-panel-container {
	display: flex;
	align-items: center;
	justify-content: center;
	position: relative;
	width: 50%;
}
</style>
