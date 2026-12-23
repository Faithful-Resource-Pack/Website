<template>
	<div class="user-header">
		<a
			v-if="user.uuid"
			:href="`https://namemc.com/profile/${user.uuid}`"
			target="_blank"
			rel="noopener noreferrer"
		>
			<img
				class="user-avatar zoom-hitbox zoom-affected"
				:src="avatar"
				:title="user.uuid"
				width="128"
				height="128"
			/>
		</a>
		<img v-else class="user-avatar" :src="avatar" title="Default Avatar" width="128" height="128" />
		<div class="flex-grow-1">
			<div class="user-header-top">
				<h1 class="subtitle d-flex align-center mb-0">
					<span class="user-username cursor-pointer" @click="copyURL">{{ username }}</span>
					<v-tooltip v-if="staffRole" location="bottom">
						<template #activator="{ props }">
							<v-icon v-bind="props" icon="mdi-crown" size="2rem" end :color="staffRole.color" />
						</template>
						{{ staffRole.role }}
					</v-tooltip>
				</h1>
				<user-media v-bind="user" />
			</div>
			<p v-if="user.bio" class="user-bio">{{ user.bio }}</p>
		</div>
	</div>
</template>

<script>
import UserMedia from "./user-media.vue";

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
	name: "user-header",
	components: {
		UserMedia,
	},
	props: {
		user: {
			type: Object,
			required: true,
		},
	},
	methods: {
		copyURL() {
			navigator.clipboard.writeText(`${location.origin}/user/${this.user.id}`);
			alert("Copied URL to clipboard!");
		},
	},
	computed: {
		avatar() {
			return `https://vzge.me/face/128/${this.user.uuid || "X-Steve"}`;
		},
		username() {
			return this.user.username || `Anonymous (${this.user.id})`;
		},
		staffRole() {
			// leverage known role order to prioritize highest role (admin > mod > developer > council)
			return ALL_ROLES.filter((r) => r.staff).find((role) => this.user.roles.includes(role.role));
		},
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
