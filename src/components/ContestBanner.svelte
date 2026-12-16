<script lang="ts">
  import { onMount } from 'svelte';
  import { TriangleAlert } from '@lucide/svelte';
  import { JUDGE_CONTESTS_API, JUDGE_CONTESTS_URL } from '../consts';

  interface UpcomingContest {
    slug: string;
    title: string;
    startsAt: string;
    endsAt: string;
  }

  let upcoming = $state<UpcomingContest | null>(null);

  onMount(() => {
    let cancelled = false;

    void (async () => {
      try {
        const response = await fetch(JUDGE_CONTESTS_API, {
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) return;
        const data = (await response.json()) as { upcoming?: UpcomingContest | null };
        if (!cancelled && data.upcoming && Date.parse(data.upcoming.startsAt) > Date.now()) {
          upcoming = data.upcoming;
        }
      } catch {
        // The banner is optional: keep the site usable if the Judge is offline.
      }
    })();

    return () => {
      cancelled = true;
    };
  });

  const dateFormatter = new Intl.DateTimeFormat('it-IT', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
</script>

{#if upcoming}
  <div class="border-b border-warning/40 bg-warning/15 text-warning">
    <a
      href={JUDGE_CONTESTS_URL}
      target="_blank"
      rel="noopener noreferrer"
      data-astro-reload
      class="mx-auto flex max-w-[72rem] flex-wrap items-center justify-between gap-x-4 gap-y-1 px-6 py-2.5 text-sm font-semibold text-current no-underline transition-colors hover:bg-warning/10"
    >
      <span class="flex items-center gap-2">
        <TriangleAlert class="size-4 shrink-0" aria-hidden="true" />
        <span>
          Gara in arrivo: <strong>{upcoming.title}</strong>
          <span class="font-normal opacity-90">
            · {dateFormatter.format(new Date(upcoming.startsAt))}
          </span>
        </span>
      </span>
      <span class="whitespace-nowrap text-xs font-bold">Apri i contests ↗</span>
    </a>
  </div>
{/if}
