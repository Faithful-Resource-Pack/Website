<!-- don't use this as an actual layout, it's a base for the real ones -->
<template>
	<div class="site-container" :class="themeClass" data-allow-mismatch="class">
		<navbar @search="toggleSearchModal" />
		<!-- grow the content to fill remaining space (footer and navbar always stay the same size) -->
		<main class="textured flex-grow-1">
			<search-modal v-if="$vuetify.display.mdAndUp" v-model="searchModalOpen" />
			<mobile-search v-else v-model="searchModalOpen" />
			<!-- technically we could declare a container inside every component but that sucks -->
			<slot v-if="layout === 'no-container'" />
			<div v-else-if="layout === 'text-container'" class="container text-container">
				<slot />
			</div>
			<div v-else class="container">
				<slot />
			</div>
		</main>
		<column-footer :theme="availableThemes[currentTheme || 'system']" @changeTheme="cycleTheme" />
	</div>
</template>

<script>
import Navbar from "~/components/navigation/navbar.vue";
import ColumnFooter from "~/components/navigation/column-footer.vue";
import SearchModal from "~/components/search/search-modal.vue";
import MobileSearch from "~/components/search/mobile-search.vue";

const THEME_KEY = "theme";
const THEMES = {
	system: {
		icon: "mdi-desktop-tower-monitor",
		name: "System",
	},
	dark: {
		icon: "mdi-weather-night",
		name: "Dark",
	},
	light: {
		icon: "mdi-white-balance-sunny",
		name: "Light",
	},
};

export default defineNuxtComponent({
	name: "main-layout",
	components: {
		Navbar,
		ColumnFooter,
		SearchModal,
		MobileSearch,
	},
	props: {
		layout: {
			type: String,
			required: false,
			default: "default",
		},
		overrideTheme: {
			type: String,
			required: false,
			default: undefined,
		},
	},
	provide() {
		return {
			theme: computed(() => this.themeClass?.replace("-theme", "")),
			isDark: computed(() => this.isDark),
		};
	},
	data() {
		return {
			searchModalOpen: false,
			searchListener: () => {},
			// must be null at first to force rerender when loaded
			currentTheme: null,
			isDark: null,
			availableThemes: THEMES,
		};
	},
	methods: {
		toggleSearchModal() {
			this.searchModalOpen = !this.searchModalOpen;
		},
		cycleTheme() {
			const keys = Object.keys(this.availableThemes);
			const currentIndex = keys.indexOf(this.currentTheme);
			const nextIndex = (currentIndex + 1) % keys.length;
			this.currentTheme = keys[nextIndex];
		},
		getDark(theme) {
			if (theme === "light") return false;
			return theme === "dark" || window.matchMedia("(prefers-color-scheme: dark)").matches;
		},
		onSystemThemeChange(theme) {
			if (this.currentTheme !== "system") return;
			this.isDark = this.getDark(theme);
		},
	},
	computed: {
		themeClass() {
			if (this.overrideTheme) return `${this.overrideTheme}-theme`;
			// null falls back to light theme which is more "neutral"
			return this.isDark ? "dark-theme" : "light-theme";
		},
	},
	beforeMount() {
		// set theme before client render (can't set on server because localStorage doesn't yet exist)
		const theme = localStorage.getItem(THEME_KEY);
		this.currentTheme = Object.keys(THEMES).includes(theme) ? theme : "system";

		this.searchListener = (event) => {
			if (event.key !== "k") return;
			// mac uses cmd+k instead of ctrl+k
			const isModified = navigator.platform.toLowerCase().includes("mac")
				? event.metaKey
				: event.ctrlKey;

			if (!isModified) return;
			event.preventDefault();

			this.toggleSearchModal();
		};

		window.addEventListener("keydown", this.searchListener);
		window
			.matchMedia("(prefers-color-scheme: dark)")
			.addEventListener("change", (ev) => ev.matches && this.onSystemThemeChange("dark"));
		window
			.matchMedia("(prefers-color-scheme: light)")
			.addEventListener("change", (ev) => ev.matches && this.onSystemThemeChange("light"));
	},
	unmounted() {
		window.removeEventListener("keydown", this.searchListener);
	},
	watch: {
		currentTheme: {
			handler(newValue) {
				if (!Object.keys(this.availableThemes).includes(newValue)) return;
				if (!this.overrideTheme) localStorage.setItem(THEME_KEY, newValue);
				this.isDark = this.getDark(this.currentTheme);
			},
			immediate: true,
		},
	},
});
</script>

<style scoped lang="scss">
// hack to force the site to take up the entire screen
.site-container {
	display: flex;
	min-height: 100vh;
	flex-flow: column nowrap;
	justify-content: space-between;
}
</style>
