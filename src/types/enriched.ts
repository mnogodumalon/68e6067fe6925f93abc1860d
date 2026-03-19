import type { PitchPraesentation, Projektabgabe, Projektdefinition, Projektregistrierung, Teambildung } from './app';

export type EnrichedPitchPraesentation = PitchPraesentation & {
  projekt_pitchName: string;
};

export type EnrichedTeambildung = Teambildung & {
  teammitgliederName: string;
  teamleiterName: string;
};

export type EnrichedProjektabgabe = Projektabgabe & {
  projektName: string;
};

export type EnrichedProjektregistrierung = Projektregistrierung & {
  team_auswahlName: string;
};

export type EnrichedProjektdefinition = Projektdefinition & {
  teamName: string;
};
