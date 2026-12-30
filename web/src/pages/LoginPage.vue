<script setup lang="ts">
import { usePageHeading } from "../pageHeading";
import { computed, reactive, ref, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { hasErrors, validateLogin, validateRegister } from "../validation";

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

// One page for both: "Log in" and "Create an account"
const mode = ref<"login" | "register">("login");
const form = reactive({ name: "", email: "", password: "" });
const submitted = ref(false);
const formEl = ref<HTMLFormElement | null>(null);

// After a wrong submit, go to the first wrong field (once Vue has marked it)
async function focusFirstError() {
  await nextTick();
  formEl.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
}
const pending = ref(false);
const serverError = ref<string | null>(null);

const errors = computed<Record<string, string | undefined>>(() =>
  mode.value === "login" ? validateLogin(form) : validateRegister(form),
);

function switchMode() {
  mode.value = mode.value === "login" ? "register" : "login";
  submitted.value = false;
  serverError.value = null;
}

async function onSubmit() {
  submitted.value = true;
  serverError.value = null;
  if (hasErrors(errors.value)) return void focusFirstError();
  pending.value = true;
  try {
    const credentials = { email: form.email.trim(), password: form.password };
    if (mode.value === "login") await auth.login(credentials);
    else await auth.register({ ...credentials, name: form.name.trim() });
    // Go back to the page that sent us here, if any. Only accept paths inside the app.
    const redirect = typeof route.query.redirect === "string" && route.query.redirect.startsWith("/")
      ? route.query.redirect
      : "/";
    await router.push(redirect);
  } catch (e) {
    serverError.value = e instanceof Error ? e.message : "Something went wrong.";
  } finally {
    pending.value = false;
  }
}

const heading = usePageHeading(() => mode.value === "login" ? "Log in" : "Create an account");
</script>

<template>
  <section class="card">
    <h1 ref="heading" tabindex="-1">{{ mode === "login" ? "Log in" : "Create an account" }}</h1>
    <p v-if="route.query.redirect" class="hint">Please log in to continue.</p>
    <p v-if="serverError" class="error" role="alert">{{ serverError }}</p>

    <form ref="formEl" novalidate @submit.prevent="onSubmit">
      <template v-if="mode === 'register'">
        <label>
          Name
          <input v-model="form.name" name="name" :aria-invalid="submitted && errors.name ? 'true' : undefined" :aria-describedby="submitted && errors.name ? 'name-error' : undefined" autocomplete="name" />
        </label>
        <p v-if="submitted && errors.name" id="name-error" class="error">{{ errors.name }}</p>
      </template>

      <label>
        Email
        <input v-model="form.email" name="email" :aria-invalid="submitted && errors.email ? 'true' : undefined" :aria-describedby="submitted && errors.email ? 'email-error' : undefined" type="email" autocomplete="email" />
      </label>
      <p v-if="submitted && errors.email" id="email-error" class="error">{{ errors.email }}</p>

      <label>
        Password
        <input
          v-model="form.password"
          name="password" :aria-invalid="submitted && errors.password ? 'true' : undefined" :aria-describedby="submitted && errors.password ? 'password-error' : undefined"
          type="password"
          :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
        />
      </label>
      <p v-if="submitted && errors.password" id="password-error" class="error">{{ errors.password }}</p>

      <button type="submit" :disabled="pending">
        {{ pending ? "Please wait..." : mode === "login" ? "Log in" : "Create account" }}
      </button>
    </form>

    <button class="link" type="button" @click="switchMode">
      {{ mode === "login" ? "No account yet? Create one" : "Already have an account? Log in" }}
    </button>
  </section>
</template>

<style scoped>
.card { background: white; border-radius: 10px; padding: 24px; max-width: 400px; margin: 24px auto; }
form { display: flex; flex-direction: column; gap: 8px; }
label { display: flex; flex-direction: column; gap: 4px; font-weight: 600; }
.error { color: #b3261e; margin: 0; font-size: 0.9rem; }
.hint { color: #4b5563; }
form button { align-self: flex-start; margin-top: 8px; }
.link { background: none; color: #245f9e; padding: 0; margin-top: 16px; }
</style>
