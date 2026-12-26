import fixtures from './gallery-fixtures.json';
import { validatePublishedWrapped } from '@agent-unwrapped/shared';
import type { PublishedWrapped } from '../types/published-wrapped';

export type GalleryListing = {
  id: string;
  publishedAt: number;
  popularScore: number;
  headlineStat: string;
  projectCount: number;
  sessionCount: number;
  agents: string[];
  archetype: string;
  handle: string;
  displayName: string;
};

export type GalleryWrapped = GalleryListing & {
  wrapped: PublishedWrapped;
};

const listings: GalleryWrapped[] = fixtures.listings.map((row) => ({
  ...row,
  wrapped: validatePublishedWrapped(row.wrapped),
}));

const byId = new Map(listings.map((item) => [item.id, item]));

export function getGalleryListings(): GalleryListing[] {
  return listings.map(({ wrapped: _w, ...listing }) => listing);
}

export function getGalleryWrapped(id: string): GalleryWrapped | undefined {
  return byId.get(id);
}

export function getAllAgentFilters(listingsInput: GalleryListing[]): string[] {
  const set = new Set<string>();
  for (const item of listingsInput) {
    for (const agent of item.agents) set.add(agent);
  }
  return [...set].sort();
}

export function getAllArchetypeFilters(listingsInput: GalleryListing[]): string[] {
  const set = new Set(listingsInput.map((item) => item.archetype));
  return [...set].sort();
}