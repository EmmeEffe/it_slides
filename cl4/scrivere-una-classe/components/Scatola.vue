<script setup lang="ts">
// L'oggetto visto dal main: i metodi public sono i pulsanti, gli attributi private stanno dentro.
// I setter (blu) mettono dentro i dati, gli altri metodi (arancione) rispondono alle richieste.

defineProps<{
  pulsanti: string[]
  dentro: string[]
  nuovi?: string[]
}>()

const parte = (m: string) => m.startsWith('set') ? 'dati' : 'richiesta'
</script>

<template>
  <div class="scatola">
    <div class="etichetta">
      L'oggetto <code>r</code> visto dal <code>main</code>
    </div>
    <div class="pulsanti">
      <span
        v-for="p in pulsanti"
        :key="p"
        class="pulsante"
        :class="[parte(p), { nuovo: nuovi?.includes(p) }]"
      >{{ p }}</span>
    </div>
    <div class="dentro">
      <div class="etichetta">
        🔒 dentro: il main non lo vede
      </div>
      <div class="attributi">
        {{ dentro.join(' · ') }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.scatola {
  border: 4px solid rgba(127, 127, 127, 0.7);
  border-radius: 0.8rem;
  padding: 0.8rem 1rem;
  background: rgba(127, 127, 127, 0.08);
}
.etichetta {
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.65;
  margin-bottom: 0.4rem;
}
.etichetta code {
  text-transform: none;
}
.pulsanti {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 0.8rem;
}
.pulsante {
  font-family: var(--slidev-code-font-family, monospace);
  font-size: 0.8rem;
  padding: 0.2rem 0.6rem;
  border-radius: 0.4rem;
  border: 2px solid;
}
.pulsante.dati {
  border-color: #3b82f6;
}
.pulsante.richiesta {
  border-color: #f97316;
}
.pulsante.nuovo {
  font-weight: bold;
  box-shadow: 0 0 0 3px rgba(250, 204, 21, 0.6);
}
.dentro {
  border: 2px dashed #ef4444;
  border-radius: 0.5rem;
  padding: 0.4rem 0.7rem;
  text-align: center;
}
.attributi {
  font-family: var(--slidev-code-font-family, monospace);
}
</style>
