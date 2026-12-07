import React from 'react';

// The shot-clock frame (t) of the shot currently on screen, provided by the Episode engine so deep
// components (Hero's procedural life layer) can animate as pure functions of t — including when a
// segment plays a stretch of the shot backwards. null outside an episode (storyboards, cast sheets).
export const ShotClock = React.createContext<number | null>(null);
