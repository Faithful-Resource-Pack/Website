<template>
	<template v-if="isReservedAccount">
		<v-alert type="warning" title="This user account is special!">
			This user account does not correspond to a real Discord account. Possible reasons include
			placeholder accounts for old contributions or organization accounts.
		</v-alert>
		<hr />
	</template>

	<user-header :user />
	<div v-if="!loading && !addons.length" class="text-center my-5">
		<v-icon size="96" icon="mdi-alert-circle-outline" />
		<p class="h4 mt-2">This user has no add-ons!</p>
	</div>
	<template v-else>
		<div class="d-flex flex-row align-center justify-center ga-5 my-5">
			<h2 class="subtitle mb-0">Add-ons</h2>
			<v-chip v-if="!loading" color="#343A40" variant="flat" size="large">
				<span class="h3">{{ addons.length }}</span>
			</v-chip>
		</div>
		<div class="grid-3">
			<template v-if="!addons.length">
				<div v-for="i in 5" :key="i" class="card">
					<v-skeleton-loader type="image, subtitle, text" :theme data-allow-mismatch="class" />
				</div>
			</template>
			<template v-else>
				<addon-card v-for="addon in addons" :key="addon.id" :addon :packs disable-favorites />
			</template>
		</div>
	</template>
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
			packs: [],
			addons: [],
			loading: true,
		};
	},
	computed: {
		isReservedAccount() {
			return this.user.id < 1000;
		},
	},
	created() {
		const { apiURL } = useRuntimeConfig().public;
		$fetch(`${apiURL}/packs/search?tag=addons`).then((res) => {
			this.packs = res;
		});
		$fetch(`${apiURL}/users/${this.user.id}/addons/approved`).then((res) => {
			this.addons = res.sort((a, b) => (b.last_updated || 0) - (a.last_updated || 0));

			// render doesn't block on packs
			this.loading = false;
		});
	},
});
</script>
