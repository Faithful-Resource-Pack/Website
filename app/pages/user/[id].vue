<template>
	<template v-if="isReservedAccount">
		<v-alert type="warning" title="This user account is special!">
			This user account does not correspond to a real Discord account. Possible reasons include
			placeholder accounts for old contributions or organization accounts.
		</v-alert>
		<hr />
	</template>
	<div class="user-header">
		<component
			:is="user?.uuid ? 'a' : 'span'"
			:href="`https://namemc.com/profile/${user.uuid}`"
			target="_blank"
			rel="noopener noreferrer"
		>
			<img
				class="user-avatar"
				:class="{ 'zoom-hitbox zoom-affected': user.uuid }"
				:src="`https://vzge.me/face/128/${user.uuid || 'X-Steve'}`"
				:title="user.uuid"
				width="128"
				height="128"
			/>
		</component>
		<div class="flex-grow-1">
			<div class="user-header-top">
				<h1 class="user-username mb-0 subtitle" @click="copyURL">
					<span class="cursor-pointer">{{ displayedUsername }}</span>
					<v-tooltip v-if="staffRole" location="bottom">
						<template #activator="{ props }">
							<v-icon v-bind="props" icon="mdi-crown" size="2rem" end :color="staffRole.color" />
						</template>
						{{ staffRole.role }}
					</v-tooltip>
				</h1>
				<user-media :id="user.id" :media="user.media" :is-reserved-account />
			</div>
			<p v-if="user.bio" class="user-bio">{{ user.bio }}</p>
		</div>
	</div>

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
				<div v-for="i in 5" :key="i" class="card pb-3">
					<v-skeleton-loader type="image, subtitle, text" :theme />
				</div>
			</template>
			<template v-else>
				<addon-card v-for="addon in addons" :key="addon.id" :addon :packs disable-favorites />
			</template>
		</div>
	</template>
</template>

<script>
import AddonCard from "~/components/addons/addon-card.vue";
import UserMedia from "~/components/user/user-media.vue";

// ordered by discord hierarchy
const ALL_ROLES = [
	{ role: "Administrator", color: "#1abc9c", staff: true },
	{ role: "Moderator", color: "#2ba4e0", staff: true },
	{ role: "Developer", color: "#9b59b6", staff: true },
	{ role: "Art Director Council", color: "#af404f", staff: true },
	{ role: "VIP", color: "#e91e63" },
	{ role: "Contributor", color: "#f1c40f" },
	{ role: "Add-on Maker", color: "#2ecc71" },
	{ role: "Mods Contributor", color: "#1f8b4c" },
	{ role: "Translator", color: "#3cda29" },
];

export default defineNuxtComponent({
	components: {
		AddonCard,
		UserMedia,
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
	methods: {
		copyURL() {
			navigator.clipboard.writeText(`${location.origin}/user/${this.user.id}`);
			alert("Copied URL to clipboard!");
		},
	},
	computed: {
		displayedUsername() {
			return this.user.username || `Anonymous (${this.user.id})`;
		},
		isReservedAccount() {
			return this.user.id < 1000;
		},
		staffRole() {
			// leverage known role order to prioritize highest role (admin > mod > developer > council)
			return ALL_ROLES.filter((r) => r.staff).find((role) => this.user.roles.includes(role.role));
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

<style scoped lang="scss">
@use "~/assets/css/variables" as *;

.user-header {
	display: flex;
	flex-flow: row nowrap;
	align-items: center;
	gap: 1.5rem;
}

// wraps username and social media separately from bio on top
.user-header-top {
	display: flex;
	flex-flow: row wrap;
	align-items: center;
	justify-content: space-between;
	gap: 0.5rem;
}

.user-avatar {
	min-width: 128px;
	min-height: 128px;
	filter: drop-shadow($shadow-card);
}

.user-username:hover {
	text-decoration: underline;
}

.user-bio {
	overflow-wrap: break-word;
}

@media screen and (max-width: $breakpoint-sm) {
	.user-header {
		flex-flow: column nowrap;
	}
	// column-reverse to place social media on top (so username and bio are together)
	.user-header-top {
		flex-flow: column-reverse nowrap;
		justify-content: center;
	}
	.user-username,
	.user-bio {
		text-align: center;
	}
}
</style>
