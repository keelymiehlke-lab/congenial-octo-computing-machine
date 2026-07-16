import React from 'react';
import StoryCompanion from './companions/StoryCompanion';
import SearchCompanion from './companions/SearchCompanion';
import JourneyCompanion from './companions/JourneyCompanion';
import NotesCompanion from './companions/NotesCompanion';
import CharacterProfilesCompanion from './companions/CharacterProfilesCompanion';

// Leaflet-based companions are lazy-loaded to avoid crashing the BibleReader
// on module load (Leaflet expects browser globals that may not be available
// during early module resolution).
const MapCompanion = React.lazy(() => import('./companions/MapCompanion'));

/**
 * Companion Registry — data-driven companion lookup.
 * 
 * To add a new companion:
 *   1. Create the companion component in src/components/companions/
 *   2. Add a lazy import above and an entry in REGISTRY
 * 
 * Heavy companions (Leaflet, etc.) MUST use React.lazy() so they don't
 * crash the page on module load.
 */
export const REGISTRY = {
  world:      MapCompanion,
  story:      StoryCompanion,
  search:     SearchCompanion,
  notes:      NotesCompanion,
  community:  null,           // Placeholder — component added when ready
  journey:    JourneyCompanion,
  people: CharacterProfilesCompanion,
  cinematic:  null,           // Placeholder — component added when ready
  history:    null,           // Placeholder — component added when ready
  audio:      null,           // Placeholder — component added when ready
  plans:      null,           // Placeholder — component added when ready
};

export function getCompanionComponent(id) {
  return REGISTRY[id] || null;
}
