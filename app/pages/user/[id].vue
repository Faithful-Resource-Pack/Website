<template>
	<template v-if="isReservedAccount">
		<v-alert type="warning" title="This user account is special!">
			This user account does not correspond to a real Discord account. Possible reasons include
			placeholder accounts for old contributions or organization accounts.
		</v-alert>
		<hr />
	</template>

	<user-header :user />

	<template v-if="hasContent">
		<v-tabs v-model="selectedTab" class="my-5">
			<v-tab
				v-for="{ name, value, count, disabled } in availableTabs"
				:key="value"
				:value
				:disabled
			>
				<div class="d-flex flex-row align-center justify-center ga-3">
					<h2 class="mb-0">{{ name }}</h2>
					<v-chip v-if="count > 0" color="#343A40" variant="flat">
						<span class="h3">{{ count }}</span>
					</v-chip>
				</div>
			</v-tab>
		</v-tabs>
		<v-tabs-window v-model="selectedTab">
			<v-tabs-window-item value="addons" class="grid-3">
				<template v-if="loadingAddons">
					<div v-for="i in 5" :key="i" class="card">
						<v-skeleton-loader type="image, subtitle, text" :theme data-allow-mismatch="class" />
					</div>
				</template>
				<template v-else>
					<addon-card v-for="addon in addons" :key="addon.id" :addon :packs disable-favorites />
				</template>
			</v-tabs-window-item>
			<v-tabs-window-item value="contributions" class="text-center">
				<v-icon size="96" icon="mdi-clock-outline" />
				<p class="h4 mt-2">Coming soon!</p>
			</v-tabs-window-item>
		</v-tabs-window>
	</template>
	<div v-else class="text-center my-5">
		<v-icon size="96" icon="mdi-alert-circle-outline" />
		<p class="h4 mt-2">This user has no content!</p>
	</div>
</template>

<script>
import UserHeader from "~/components/user/user-header.vue";
import AddonCard from "~/components/addons/addon-card.vue";

export default defineNuxtComponent({
	components: {
		UserHeader,
		AddonCard,
	},
	inject: ["theme"],
	setup() {
		definePageMeta({
			validate: (route) =>
				typeof route.params.id === "string" &&
				(/^\d+$/.test(route.params.id) || route.params.id.startsWith("@")),
			disableDefaultMeta: true,
		});
	},
	async asyncData() {
		const { id } = useRoute().params;
		const customSlug = id.startsWith("@");

		const { apiURL } = useRuntimeConfig().public;

		try {
			let user;
			if (customSlug) {
				user = await $fetch(`${apiURL}/users/${id.slice(1)}`);
				// try for exact match
				if (Array.isArray(user))
					user = user.find((u) => u.username.toLowerCase() === id.slice(1).toLowerCase());
				if (!user) throw new Error("No user with same username found");
			} else user = await $fetch(`${apiURL}/users/${id}`);

			if (user.anonymous) throw new Error("User is anonymous");
			useSeoMeta(
				generateMetaTags({
					title: `User: ${user.username || user.id}`,
					description: `${user.bio}`,
				}),
			);

			return { user };
		} catch (err) {
			throw createError({ statusCode: 404, statusMessage: String(err) });
		}
	},
	data() {
		return {
			selectedTab: null,
			packs: [],
			addons: [],
			contributions: [],
			loadingAddons: true,
			loadingContribs: true,
		};
	},
	computed: {
		isReservedAccount() {
			return this.user.id < 1000;
		},
		loading() {
			return this.loadingAddons || this.loadingContribs;
		},
		hasContent() {
			return this.loading ? true : this.addons.length || this.contributions.length;
		},
		availableTabs() {
			// store tabs programmatically to reuse in validation logic (ordered by priority)
			return [
				{
					name: "Add-ons",
					value: "addons",
					count: this.addons.length,
					disabled: !this.loadingAddons && !this.addons.length,
				},
				{
					name: "Contributions",
					value: "contributions",
					count: this.contributions.length,
					disabled: !this.loadingContribs && !this.contributions.length,
				},
			];
		},
	},
	watch: {
		selectedTab(newValue) {
			// prevent pre-validation navigation before creation
			if (this.loading) return;

			let route = location.pathname.split("?")[0];
			if (newValue !== null) route += `?show=${newValue}`;
			history.replaceState({}, null, route);
		},
	},
	created() {
		// immediately set tab to make display look nice, validation happens after checking
		this.selectedTab = this.$route.query.show || null;
		const { apiURL } = useRuntimeConfig().public;

		Promise.all([
			$fetch(`${apiURL}/packs/search?type=submission`).then((res) => {
				this.packs = res;
			}),
			$fetch(`${apiURL}/users/${this.user.id}/addons/approved`).then((res) => {
				this.addons = res.sort((a, b) => (b.last_updated || 0) - (a.last_updated || 0));
				this.loadingAddons = false;
			}),
			$fetch(`${apiURL}/users/${this.user.id}/contributions/current`).then((res) => {
				this.contributions = res.sort((a, b) => b.date - a.date);
				this.loadingContribs = false;
			}),
		]).then(() => {
			// set tab to default if not in query params or existing tab doesn't exist/is disabled
			const candidateTabs = this.availableTabs.filter((t) => t.count > 0);
			if (this.selectedTab === null || !candidateTabs.some((t) => t.value === this.selectedTab))
				this.selectedTab = candidateTabs[0].value || null;
		});
	},
});
</script>
