import MapCompanion from './companions/MapCompanion';
import StoryCompanion from './companions/StoryCompanion';
import SearchCompanion from './companions/SearchCompanion';
import JourneyCompanion from './companions/JourneyCompanion';
import NotesCompanion from './companions/NotesCompanion';
import CharacterProfilesCompanion from './companions/CharacterProfilesCompanion';

/**
 * Companion Registry — data-driven companion lookup.
 * 
 * To add a new companion:
 *   1. Create the companion component in src/components/companions/
 *   2. Import it at the top of this file
 *   3. Add an entry to REGISTRY with its id and component
 * 
 * No other file needs to change. The dock, panel, and rendering
 * all derive from this single registry.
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
