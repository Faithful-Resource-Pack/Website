<script setup>
definePageMeta({
	middleware: "coffee",
});
</script>

<template>
	<coffee-page />
</template>

<script>
import CoffeePage from "~/components/fun/coffee-page.vue";

export default defineNuxtComponent({
	components: {
		CoffeePage,
	},
});
</script>
