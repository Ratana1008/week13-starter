<script setup lang="ts">
import { computed, reactive, ref, nextTick } from "vue";
import type { BookingInput } from "../types";
import { hasErrors, validateBooking } from "../validation";

const props = defineProps<{ seatsLeft: number; pending?: boolean }>();
const emit = defineEmits<{ submit: [input: BookingInput] }>();

// No name or email any more: the API takes them from the logged-in user
const form = reactive<BookingInput>({ seats: 1 });
const submitted = ref(false);
const formEl = ref<HTMLFormElement | null>(null);

// After a wrong submit, go to the first wrong field (once Vue has marked it)
async function focusFirstError() {
  await nextTick();
  formEl.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
}

// Recomputed on every keystroke, but only shown after the first submit
const errors = computed(() => validateBooking(form, props.seatsLeft));

function onSubmit() {
  submitted.value = true;
  if (hasErrors(errors.value)) return void focusFirstError();
  emit("submit", { seats: form.seats });
}
</script>

<template>
  <form ref="formEl" novalidate @submit.prevent="onSubmit">
    <label>
      Seats
      <input v-model.number="form.seats" name="seats" :aria-invalid="submitted && errors.seats ? 'true' : undefined" :aria-describedby="submitted && errors.seats ? 'seats-error' : undefined" type="number" min="1" max="4" />
    </label>
    <p v-if="submitted && errors.seats" id="seats-error" class="error">{{ errors.seats }}</p>

    <button type="submit" :disabled="pending">{{ pending ? "Booking..." : "Book" }}</button>
  </form>
</template>

<style scoped>
form { display: flex; flex-direction: column; gap: 8px; max-width: 360px; }
label { display: flex; flex-direction: column; gap: 4px; font-weight: 600; }
.error { color: #b3261e; margin: 0; font-size: 0.9rem; }
button { align-self: flex-start; margin-top: 8px; }
</style>
