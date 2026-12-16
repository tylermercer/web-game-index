<template>
  <div class="container">
    <div class="search-container">
      <label for="search" class="search">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M15.5 15.5 21 21M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"/></svg>
        <span class="u-visually-hidden">Filter games</span>
        <input v-model="query" id="search" type="search" autocomplete="off" placeholder="Filter games" />
      </label>
    </div>
    <div class="results">
      <ul v-if="filteredGames.length">
        <li v-for="game in filteredGames" :key="game.url">
          <div class="game">
            <a class="title" :href="game.url" rel="noreferrer nofollow">{{ game.name }}</a>
            <span class="subtitle" v-if="game.implOf">based on {{ game.implOf }}</span>
            <span class="description" v-if="game.description">{{ game.description }}</span>
          </div>
        </li>
      </ul>
      <p v-else-if="query" class="no-results">
        No results
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Fuse from 'fuse.js'

// Props
const props = defineProps<{
  games: Array<{
    name: string
    description?: string
    implOf?: string
    url: string
  }>
}>()

const query = ref('')

const fuse = new Fuse(props.games, {
  keys: ['name', 'description', 'implOf', 'url']
})

const filteredGames = computed(() => {
  if (!query.value) return props.games
  return fuse.search(query.value).map(r => r.item)
})
</script>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
}

.search-container {
  margin: 0 auto;
  padding: 10px;
  font-size: 1.5em;
}

.search svg {
  flex: none;
  margin: 10px;
  color: var(--ink);
}

.search-container .search {
  border-radius: var(--box-radius);
  background: var(--gray-1);
  display: flex;
  align-items: center;
  border: var(--box-border);
  width: 100%;
  text-align: center;
  color: inherit;
}
.search-container::after {
  display: block;
  content: '';
  width: 0%;
  height: 2.5px;
  margin: 1px auto;
  background-color: var(--primary-9);
  transition: width 0.15s ease-out;
}
.search-container:focus-within::after {
  width: 90%;
}

.search input {
  border: none;
  outline: none;
  background-color: transparent;
  font-size: var(--step-0);
  font-weight: normal;
}

.results ul {
  display: flex;
  flex-flow: row wrap;
  justify-content: center;
  padding: 0;
  list-style: none;
}

.results li {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin: 10px;
  width: 300px;
}

.game {
  border-radius: var(--box-radius);
  background: var(--gray-1);
  border: var(--box-border);
  padding: 10px;
  box-shadow: 4px 4px 0 var(--primary-9);
}

.game .title {
  display: block;
  font-weight: bold;
  margin-top: -4px;
}
.game .subtitle {
  display: block;
  font-size: 0.7rem;
  margin-top: 2px;
  color: var(--gray-11);
}

.game .description {
  display: block;
  margin-top: 4px;
  color: var(--gray-11);
}

.no-results {
  text-align: center;
}
</style>
