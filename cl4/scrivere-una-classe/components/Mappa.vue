<script setup lang="ts">
// Le quattro parti del problema, in alto a destra: si evidenzia quella che stiamo affrontando.

defineProps<{ attiva?: 'dati' | 'richiesta' | 'risoluzione' | 'risposta' }>()

const parti = [
  { id: 'dati', nome: 'Dati', colore: '#3b82f6' },
  { id: 'richiesta', nome: 'Richiesta', colore: '#f97316' },
  { id: 'risoluzione', nome: 'Risoluzione', colore: '#22c55e' },
  { id: 'risposta', nome: 'Risposta', colore: '#a855f7' },
]
</script>

<template>
  <div class="mappa">
    <span
      v-for="p in parti"
      :key="p.id"
      class="parte"
      :class="{ attiva: p.id === attiva }"
      :style="{ '--colore': p.colore }"
    >{{ p.nome }}</span>
  </div>
</template>

<style scoped>
.mappa {
  position: absolute;
  top: 1.1rem;
  right: 1.4rem;
  display: flex;
  gap: 0.3rem;
}
.parte {
  font-size: 0.6rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  border: 1.5px solid var(--colore);
  color: var(--colore);
  opacity: 0.35;
}
.parte.attiva {
  opacity: 1;
  background: var(--colore);
  color: white;
  font-weight: bold;
}
</style>
