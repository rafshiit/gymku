'use client';

import React, { useEffect, useState } from 'react';
import { MovementPattern, MuscleGroup } from '@/lib/types';
import { MUSCLE_COLORS } from '@/lib/utils';
import { Pause, Play } from 'lucide-react';

interface PosePoint {
  x: number;
  y: number;
}

interface FigurePose {
  head: PosePoint;
  neck: PosePoint;
  hip: PosePoint;
  kneeL: PosePoint;
  footL: PosePoint;
  kneeR: PosePoint;
  footR: PosePoint;
  elbowL: PosePoint;
  handL: PosePoint;
  elbowR: PosePoint;
  handR: PosePoint;
  activeJoints?: ('chest' | 'back' | 'shoulders' | 'arms' | 'legs' | 'core')[];
}

interface PatternSpec {
  start: FigurePose;
  peak: FigurePose;
  prop: 'barbell' | 'dumbbell' | 'bench' | 'incline-bench' | 'pullup-bar' | 'cable-high' | 'cable-low' | 'cable-mid' | 'machine-press' | 'machine-leg' | 'dip-bar' | 'floor';
  arrow: { x1: number; y1: number; x2: number; y2: number };
  labelStart: string;
  labelPeak: string;
}

const STAND_BASE = (overrides: Partial<FigurePose> = {}): FigurePose => ({
  head: { x: 80, y: 34 },
  neck: { x: 80, y: 50 },
  hip: { x: 80, y: 94 },
  kneeL: { x: 72, y: 122 },
  footL: { x: 70, y: 148 },
  kneeR: { x: 88, y: 122 },
  footR: { x: 90, y: 148 },
  elbowL: { x: 64, y: 74 },
  handL: { x: 62, y: 96 },
  elbowR: { x: 96, y: 74 },
  handR: { x: 98, y: 96 },
  ...overrides,
});

const SPECS: Record<MovementPattern, PatternSpec> = {
  'bench-press': {
    prop: 'bench',
    arrow: { x1: 90, y1: 86, x2: 90, y2: 46 },
    labelStart: 'Turun ke Dada',
    labelPeak: 'Dorong Atas',
    start: {
      head: { x: 46, y: 96 }, neck: { x: 60, y: 98 }, hip: { x: 98, y: 100 },
      kneeL: { x: 118, y: 116 }, footL: { x: 122, y: 148 },
      kneeR: { x: 124, y: 118 }, footR: { x: 128, y: 148 },
      elbowL: { x: 64, y: 110 }, handL: { x: 68, y: 86 },
      elbowR: { x: 74, y: 110 }, handR: { x: 74, y: 86 },
    },
    peak: {
      head: { x: 46, y: 96 }, neck: { x: 60, y: 98 }, hip: { x: 98, y: 100 },
      kneeL: { x: 118, y: 116 }, footL: { x: 122, y: 148 },
      kneeR: { x: 124, y: 118 }, footR: { x: 128, y: 148 },
      elbowL: { x: 64, y: 78 }, handL: { x: 68, y: 52 },
      elbowR: { x: 74, y: 78 }, handR: { x: 74, y: 52 },
    },
  },
  'incline-press': {
    prop: 'incline-bench',
    arrow: { x1: 72, y1: 66, x2: 88, y2: 34 },
    labelStart: 'Regang Dada Atas',
    labelPeak: 'Dorong Atas',
    start: {
      head: { x: 54, y: 70 }, neck: { x: 64, y: 80 }, hip: { x: 96, y: 106 },
      kneeL: { x: 118, y: 120 }, footL: { x: 122, y: 148 },
      kneeR: { x: 124, y: 122 }, footR: { x: 128, y: 148 },
      elbowL: { x: 58, y: 98 }, handL: { x: 68, y: 72 },
      elbowR: { x: 78, y: 98 }, handR: { x: 78, y: 72 },
    },
    peak: {
      head: { x: 54, y: 70 }, neck: { x: 64, y: 80 }, hip: { x: 96, y: 106 },
      kneeL: { x: 118, y: 120 }, footL: { x: 122, y: 148 },
      kneeR: { x: 124, y: 122 }, footR: { x: 128, y: 148 },
      elbowL: { x: 68, y: 60 }, handL: { x: 76, y: 36 },
      elbowR: { x: 82, y: 62 }, handR: { x: 84, y: 38 },
    },
  },
  'push-up': {
    prop: 'floor',
    arrow: { x1: 122, y1: 118, x2: 122, y2: 86 },
    labelStart: 'Turun Dada',
    labelPeak: 'Dorong Naik',
    start: {
      head: { x: 122, y: 104 }, neck: { x: 108, y: 112 }, hip: { x: 74, y: 124 },
      kneeL: { x: 52, y: 135 }, footL: { x: 34, y: 146 },
      kneeR: { x: 54, y: 136 }, footR: { x: 36, y: 146 },
      elbowL: { x: 92, y: 126 }, handL: { x: 108, y: 146 },
      elbowR: { x: 96, y: 126 }, handR: { x: 112, y: 146 },
    },
    peak: {
      head: { x: 122, y: 74 }, neck: { x: 108, y: 84 }, hip: { x: 74, y: 108 },
      kneeL: { x: 52, y: 126 }, footL: { x: 34, y: 146 },
      kneeR: { x: 54, y: 128 }, footR: { x: 36, y: 146 },
      elbowL: { x: 106, y: 116 }, handL: { x: 108, y: 146 },
      elbowR: { x: 110, y: 116 }, handR: { x: 112, y: 146 },
    },
  },
  'chest-fly': {
    prop: 'cable-mid',
    arrow: { x1: 42, y1: 72, x2: 76, y2: 72 },
    labelStart: 'Buka Lengan',
    labelPeak: 'Satukan Dada',
    start: STAND_BASE({
      elbowL: { x: 46, y: 66 }, handL: { x: 36, y: 74 },
      elbowR: { x: 114, y: 66 }, handR: { x: 124, y: 74 },
    }),
    peak: STAND_BASE({
      elbowL: { x: 64, y: 72 }, handL: { x: 76, y: 72 },
      elbowR: { x: 96, y: 72 }, handR: { x: 84, y: 72 },
    }),
  },
  'dip': {
    prop: 'dip-bar',
    arrow: { x1: 116, y1: 96, x2: 116, y2: 64 },
    labelStart: 'Turun 90°',
    labelPeak: 'Dorong Lurus',
    start: {
      head: { x: 82, y: 66 }, neck: { x: 80, y: 80 }, hip: { x: 78, y: 112 },
      kneeL: { x: 70, y: 128 }, footL: { x: 62, y: 140 },
      kneeR: { x: 74, y: 130 }, footR: { x: 66, y: 142 },
      elbowL: { x: 56, y: 92 }, handL: { x: 62, y: 72 },
      elbowR: { x: 100, y: 92 }, handR: { x: 96, y: 72 },
    },
    peak: {
      head: { x: 82, y: 36 }, neck: { x: 80, y: 50 }, hip: { x: 78, y: 86 },
      kneeL: { x: 74, y: 112 }, footL: { x: 70, y: 134 },
      kneeR: { x: 80, y: 112 }, footR: { x: 76, y: 134 },
      elbowL: { x: 64, y: 64 }, handL: { x: 62, y: 72 },
      elbowR: { x: 94, y: 64 }, handR: { x: 96, y: 72 },
    },
  },
  'pull-up': {
    prop: 'pullup-bar',
    arrow: { x1: 122, y1: 72, x2: 122, y2: 38 },
    labelStart: 'Gantung Lurus',
    labelPeak: 'Dagu Lewat Bar',
    start: {
      head: { x: 80, y: 54 }, neck: { x: 80, y: 68 }, hip: { x: 80, y: 104 },
      kneeL: { x: 74, y: 126 }, footL: { x: 72, y: 146 },
      kneeR: { x: 86, y: 126 }, footR: { x: 88, y: 146 },
      elbowL: { x: 62, y: 46 }, handL: { x: 54, y: 24 },
      elbowR: { x: 98, y: 46 }, handR: { x: 106, y: 24 },
    },
    peak: {
      head: { x: 80, y: 22 }, neck: { x: 80, y: 36 }, hip: { x: 80, y: 74 },
      kneeL: { x: 74, y: 102 }, footL: { x: 70, y: 122 },
      kneeR: { x: 86, y: 102 }, footR: { x: 84, y: 122 },
      elbowL: { x: 50, y: 52 }, handL: { x: 54, y: 24 },
      elbowR: { x: 110, y: 52 }, handR: { x: 106, y: 24 },
    },
  },
  'lat-pulldown': {
    prop: 'cable-high',
    arrow: { x1: 118, y1: 42, x2: 118, y2: 76 },
    labelStart: 'Lengan Atas',
    labelPeak: 'Tarik ke Dada',
    start: {
      head: { x: 80, y: 60 }, neck: { x: 80, y: 74 }, hip: { x: 80, y: 112 },
      kneeL: { x: 104, y: 112 }, footL: { x: 104, y: 146 },
      kneeR: { x: 108, y: 114 }, footR: { x: 108, y: 146 },
      elbowL: { x: 60, y: 52 }, handL: { x: 54, y: 32 },
      elbowR: { x: 100, y: 52 }, handR: { x: 106, y: 32 },
    },
    peak: {
      head: { x: 80, y: 60 }, neck: { x: 80, y: 74 }, hip: { x: 80, y: 112 },
      kneeL: { x: 104, y: 112 }, footL: { x: 104, y: 146 },
      kneeR: { x: 108, y: 114 }, footR: { x: 108, y: 146 },
      elbowL: { x: 54, y: 84 }, handL: { x: 58, y: 68 },
      elbowR: { x: 106, y: 84 }, handR: { x: 102, y: 68 },
    },
  },
  'barbell-row': {
    prop: 'barbell',
    arrow: { x1: 124, y1: 108, x2: 124, y2: 78 },
    labelStart: 'Beban Bawah',
    labelPeak: 'Tarik ke Perut',
    start: {
      head: { x: 108, y: 58 }, neck: { x: 96, y: 68 }, hip: { x: 66, y: 92 },
      kneeL: { x: 74, y: 120 }, footL: { x: 72, y: 148 },
      kneeR: { x: 80, y: 122 }, footR: { x: 78, y: 148 },
      elbowL: { x: 96, y: 92 }, handL: { x: 100, y: 114 },
      elbowR: { x: 102, y: 92 }, handR: { x: 106, y: 114 },
    },
    peak: {
      head: { x: 108, y: 58 }, neck: { x: 96, y: 68 }, hip: { x: 66, y: 92 },
      kneeL: { x: 74, y: 120 }, footL: { x: 72, y: 148 },
      kneeR: { x: 80, y: 122 }, footR: { x: 78, y: 148 },
      elbowL: { x: 72, y: 66 }, handL: { x: 84, y: 86 },
      elbowR: { x: 76, y: 66 }, handR: { x: 88, y: 86 },
    },
  },
  'seated-row': {
    prop: 'cable-low',
    arrow: { x1: 110, y1: 96, x2: 72, y2: 96 },
    labelStart: 'Raih Depan',
    labelPeak: 'Tarik Rapat',
    start: {
      head: { x: 72, y: 62 }, neck: { x: 72, y: 76 }, hip: { x: 68, y: 118 },
      kneeL: { x: 96, y: 118 }, footL: { x: 122, y: 124 },
      kneeR: { x: 98, y: 122 }, footR: { x: 124, y: 128 },
      elbowL: { x: 92, y: 88 }, handL: { x: 112, y: 94 },
      elbowR: { x: 94, y: 92 }, handR: { x: 114, y: 98 },
    },
    peak: {
      head: { x: 62, y: 60 }, neck: { x: 64, y: 74 }, hip: { x: 68, y: 118 },
      kneeL: { x: 96, y: 118 }, footL: { x: 122, y: 124 },
      kneeR: { x: 98, y: 122 }, footR: { x: 124, y: 128 },
      elbowL: { x: 46, y: 94 }, handL: { x: 72, y: 98 },
      elbowR: { x: 50, y: 98 }, handR: { x: 76, y: 102 },
    },
  },
  'deadlift': {
    prop: 'barbell',
    arrow: { x1: 124, y1: 132, x2: 124, y2: 86 },
    labelStart: 'Setup Lantai',
    labelPeak: 'Lockout Tegak',
    start: {
      head: { x: 108, y: 70 }, neck: { x: 96, y: 80 }, hip: { x: 64, y: 104 },
      kneeL: { x: 84, y: 124 }, footL: { x: 82, y: 148 },
      kneeR: { x: 88, y: 126 }, footR: { x: 86, y: 148 },
      elbowL: { x: 96, y: 108 }, handL: { x: 98, y: 134 },
      elbowR: { x: 100, y: 108 }, handR: { x: 102, y: 134 },
    },
    peak: {
      head: { x: 82, y: 34 }, neck: { x: 80, y: 50 }, hip: { x: 80, y: 94 },
      kneeL: { x: 80, y: 122 }, footL: { x: 80, y: 148 },
      kneeR: { x: 84, y: 122 }, footR: { x: 84, y: 148 },
      elbowL: { x: 86, y: 78 }, handL: { x: 92, y: 98 },
      elbowR: { x: 90, y: 78 }, handR: { x: 96, y: 98 },
    },
  },
  'overhead-press': {
    prop: 'barbell',
    arrow: { x1: 122, y1: 56, x2: 122, y2: 20 },
    labelStart: 'Depan Bahu',
    labelPeak: 'Dorong Atas',
    start: STAND_BASE({
      elbowL: { x: 58, y: 70 }, handL: { x: 62, y: 52 },
      elbowR: { x: 102, y: 70 }, handR: { x: 98, y: 52 },
    }),
    peak: STAND_BASE({
      elbowL: { x: 62, y: 34 }, handL: { x: 64, y: 18 },
      elbowR: { x: 98, y: 34 }, handR: { x: 96, y: 18 },
    }),
  },
  'lateral-raise': {
    prop: 'dumbbell',
    arrow: { x1: 112, y1: 88, x2: 128, y2: 52 },
    labelStart: 'Samping Paha',
    labelPeak: 'Sejajar Bahu',
    start: STAND_BASE({
      elbowL: { x: 60, y: 74 }, handL: { x: 58, y: 96 },
      elbowR: { x: 100, y: 74 }, handR: { x: 102, y: 96 },
    }),
    peak: STAND_BASE({
      elbowL: { x: 46, y: 54 }, handL: { x: 30, y: 52 },
      elbowR: { x: 114, y: 54 }, handR: { x: 130, y: 52 },
    }),
  },
  'face-pull': {
    prop: 'cable-mid',
    arrow: { x1: 108, y1: 48, x2: 72, y2: 40 },
    labelStart: 'Lengan Lurus',
    labelPeak: 'Tarik ke Dahi',
    start: STAND_BASE({
      elbowL: { x: 96, y: 52 }, handL: { x: 118, y: 50 },
      elbowR: { x: 98, y: 56 }, handR: { x: 120, y: 54 },
    }),
    peak: STAND_BASE({
      elbowL: { x: 76, y: 38 }, handL: { x: 86, y: 36 },
      elbowR: { x: 88, y: 38 }, handR: { x: 88, y: 40 },
    }),
  },
  'bicep-curl': {
    prop: 'barbell',
    arrow: { x1: 118, y1: 96, x2: 118, y2: 54 },
    labelStart: 'Lengan Bawah',
    labelPeak: 'Curl Penuh',
    start: STAND_BASE({
      elbowL: { x: 62, y: 74 }, handL: { x: 60, y: 96 },
      elbowR: { x: 98, y: 74 }, handR: { x: 100, y: 96 },
    }),
    peak: STAND_BASE({
      elbowL: { x: 62, y: 76 }, handL: { x: 68, y: 52 },
      elbowR: { x: 98, y: 76 }, handR: { x: 92, y: 52 },
    }),
  },
  'hammer-curl': {
    prop: 'dumbbell',
    arrow: { x1: 118, y1: 96, x2: 118, y2: 54 },
    labelStart: 'Posisi Netral',
    labelPeak: 'Angkat Bahu',
    start: STAND_BASE({
      elbowL: { x: 62, y: 74 }, handL: { x: 62, y: 96 },
      elbowR: { x: 98, y: 74 }, handR: { x: 98, y: 96 },
    }),
    peak: STAND_BASE({
      elbowL: { x: 62, y: 76 }, handL: { x: 64, y: 52 },
      elbowR: { x: 98, y: 76 }, handR: { x: 96, y: 52 },
    }),
  },
  'tricep-pushdown': {
    prop: 'cable-high',
    arrow: { x1: 122, y1: 72, x2: 122, y2: 108 },
    labelStart: 'Siku 90°',
    labelPeak: 'Lurus Bawah',
    start: STAND_BASE({
      elbowL: { x: 86, y: 76 }, handL: { x: 108, y: 70 },
      elbowR: { x: 90, y: 76 }, handR: { x: 112, y: 72 },
    }),
    peak: STAND_BASE({
      elbowL: { x: 86, y: 78 }, handL: { x: 98, y: 104 },
      elbowR: { x: 90, y: 78 }, handR: { x: 102, y: 104 },
    }),
  },
  'tricep-extension': {
    prop: 'dumbbell',
    arrow: { x1: 116, y1: 42, x2: 116, y2: 16 },
    labelStart: 'Belakang Kepala',
    labelPeak: 'Lurus Atas',
    start: STAND_BASE({
      elbowL: { x: 74, y: 30 }, handL: { x: 66, y: 48 },
      elbowR: { x: 86, y: 30 }, handR: { x: 72, y: 48 },
    }),
    peak: STAND_BASE({
      elbowL: { x: 74, y: 28 }, handL: { x: 78, y: 14 },
      elbowR: { x: 86, y: 28 }, handR: { x: 82, y: 14 },
    }),
  },
  'squat': {
    prop: 'barbell',
    arrow: { x1: 124, y1: 92, x2: 124, y2: 46 },
    labelStart: 'Turun Paralel',
    labelPeak: 'Berdiri Tegak',
    start: {
      head: { x: 86, y: 66 }, neck: { x: 80, y: 80 }, hip: { x: 60, y: 112 },
      kneeL: { x: 96, y: 114 }, footL: { x: 84, y: 148 },
      kneeR: { x: 100, y: 116 }, footR: { x: 88, y: 148 },
      elbowL: { x: 66, y: 86 }, handL: { x: 72, y: 74 },
      elbowR: { x: 76, y: 86 }, handR: { x: 82, y: 74 },
    },
    peak: {
      head: { x: 82, y: 34 }, neck: { x: 80, y: 50 }, hip: { x: 80, y: 94 },
      kneeL: { x: 82, y: 122 }, footL: { x: 80, y: 148 },
      kneeR: { x: 86, y: 122 }, footR: { x: 84, y: 148 },
      elbowL: { x: 68, y: 60 }, handL: { x: 74, y: 48 },
      elbowR: { x: 78, y: 60 }, handR: { x: 84, y: 48 },
    },
  },
  'leg-press': {
    prop: 'machine-leg',
    arrow: { x1: 102, y1: 84, x2: 126, y2: 64 },
    labelStart: 'Lutut 90°',
    labelPeak: 'Dorong Kaki',
    start: {
      head: { x: 46, y: 78 }, neck: { x: 52, y: 92 }, hip: { x: 68, y: 118 },
      kneeL: { x: 84, y: 88 }, footL: { x: 108, y: 78 },
      kneeR: { x: 88, y: 92 }, footR: { x: 112, y: 82 },
      elbowL: { x: 64, y: 106 }, handL: { x: 78, y: 112 },
      elbowR: { x: 68, y: 106 }, handR: { x: 80, y: 114 },
    },
    peak: {
      head: { x: 46, y: 78 }, neck: { x: 52, y: 92 }, hip: { x: 68, y: 118 },
      kneeL: { x: 98, y: 96 }, footL: { x: 126, y: 72 },
      kneeR: { x: 102, y: 100 }, footR: { x: 130, y: 76 },
      elbowL: { x: 64, y: 106 }, handL: { x: 78, y: 112 },
      elbowR: { x: 68, y: 106 }, handR: { x: 80, y: 114 },
    },
  },
  'lunge': {
    prop: 'dumbbell',
    arrow: { x1: 128, y1: 118, x2: 128, y2: 74 },
    labelStart: 'Lutut Bawah',
    labelPeak: 'Dorong Naik',
    start: {
      head: { x: 80, y: 58 }, neck: { x: 80, y: 72 }, hip: { x: 78, y: 110 },
      kneeL: { x: 108, y: 112 }, footL: { x: 108, y: 148 },
      kneeR: { x: 64, y: 142 }, footR: { x: 38, y: 146 },
      elbowL: { x: 72, y: 96 }, handL: { x: 72, y: 118 },
      elbowR: { x: 88, y: 96 }, handR: { x: 88, y: 118 },
    },
    peak: STAND_BASE({
      elbowL: { x: 68, y: 76 }, handL: { x: 68, y: 98 },
      elbowR: { x: 92, y: 76 }, handR: { x: 92, y: 98 },
    }),
  },
  'leg-extension': {
    prop: 'machine-leg',
    arrow: { x1: 104, y1: 136, x2: 128, y2: 106 },
    labelStart: 'Tekuk Bawah',
    labelPeak: 'Lurus Depan',
    start: {
      head: { x: 60, y: 54 }, neck: { x: 60, y: 68 }, hip: { x: 64, y: 106 },
      kneeL: { x: 96, y: 106 }, footL: { x: 96, y: 140 },
      kneeR: { x: 100, y: 108 }, footR: { x: 100, y: 140 },
      elbowL: { x: 68, y: 88 }, handL: { x: 82, y: 102 },
      elbowR: { x: 70, y: 88 }, handR: { x: 84, y: 102 },
    },
    peak: {
      head: { x: 60, y: 54 }, neck: { x: 60, y: 68 }, hip: { x: 64, y: 106 },
      kneeL: { x: 96, y: 106 }, footL: { x: 128, y: 106 },
      kneeR: { x: 100, y: 108 }, footR: { x: 130, y: 108 },
      elbowL: { x: 68, y: 88 }, handL: { x: 82, y: 102 },
      elbowR: { x: 70, y: 88 }, handR: { x: 84, y: 102 },
    },
  },
  'romanian-deadlift': {
    prop: 'barbell',
    arrow: { x1: 124, y1: 120, x2: 124, y2: 80 },
    labelStart: 'Hip Hinge',
    labelPeak: 'Berdiri Tegak',
    start: {
      head: { x: 112, y: 64 }, neck: { x: 100, y: 74 }, hip: { x: 60, y: 92 },
      kneeL: { x: 72, y: 122 }, footL: { x: 74, y: 148 },
      kneeR: { x: 78, y: 122 }, footR: { x: 80, y: 148 },
      elbowL: { x: 96, y: 98 }, handL: { x: 96, y: 122 },
      elbowR: { x: 102, y: 98 }, handR: { x: 102, y: 122 },
    },
    peak: {
      head: { x: 82, y: 34 }, neck: { x: 80, y: 50 }, hip: { x: 80, y: 94 },
      kneeL: { x: 80, y: 122 }, footL: { x: 80, y: 148 },
      kneeR: { x: 84, y: 122 }, footR: { x: 84, y: 148 },
      elbowL: { x: 86, y: 78 }, handL: { x: 92, y: 98 },
      elbowR: { x: 90, y: 78 }, handR: { x: 96, y: 98 },
    },
  },
  'leg-curl': {
    prop: 'bench',
    arrow: { x1: 132, y1: 106, x2: 104, y2: 68 },
    labelStart: 'Kaki Lurus',
    labelPeak: 'Tekuk Penuh',
    start: {
      head: { x: 38, y: 94 }, neck: { x: 52, y: 98 }, hip: { x: 88, y: 102 },
      kneeL: { x: 112, y: 102 }, footL: { x: 138, y: 102 },
      kneeR: { x: 114, y: 106 }, footR: { x: 140, y: 106 },
      elbowL: { x: 42, y: 110 }, handL: { x: 50, y: 116 },
      elbowR: { x: 46, y: 110 }, handR: { x: 54, y: 116 },
    },
    peak: {
      head: { x: 38, y: 94 }, neck: { x: 52, y: 98 }, hip: { x: 88, y: 102 },
      kneeL: { x: 112, y: 102 }, footL: { x: 98, y: 70 },
      kneeR: { x: 114, y: 106 }, footR: { x: 102, y: 72 },
      elbowL: { x: 42, y: 110 }, handL: { x: 50, y: 116 },
      elbowR: { x: 46, y: 110 }, handR: { x: 54, y: 116 },
    },
  },
  'hip-thrust': {
    prop: 'bench',
    arrow: { x1: 88, y1: 132, x2: 88, y2: 92 },
    labelStart: 'Pinggul Bawah',
    labelPeak: 'Angkat Lurus',
    start: {
      head: { x: 48, y: 78 }, neck: { x: 56, y: 92 }, hip: { x: 80, y: 132 },
      kneeL: { x: 112, y: 110 }, footL: { x: 116, y: 148 },
      kneeR: { x: 118, y: 112 }, footR: { x: 122, y: 148 },
      elbowL: { x: 64, y: 110 }, handL: { x: 82, y: 126 },
      elbowR: { x: 68, y: 112 }, handR: { x: 84, y: 128 },
    },
    peak: {
      head: { x: 44, y: 88 }, neck: { x: 56, y: 96 }, hip: { x: 88, y: 98 },
      kneeL: { x: 118, y: 102 }, footL: { x: 120, y: 148 },
      kneeR: { x: 122, y: 104 }, footR: { x: 124, y: 148 },
      elbowL: { x: 66, y: 96 }, handL: { x: 88, y: 94 },
      elbowR: { x: 70, y: 98 }, handR: { x: 92, y: 96 },
    },
  },
  'calf-raise': {
    prop: 'floor',
    arrow: { x1: 120, y1: 142, x2: 120, y2: 108 },
    labelStart: 'Tumit Turun',
    labelPeak: 'Jinjit Tinggi',
    start: STAND_BASE({
      footL: { x: 74, y: 148 }, footR: { x: 86, y: 148 },
    }),
    peak: STAND_BASE({
      head: { x: 80, y: 26 }, neck: { x: 80, y: 42 }, hip: { x: 80, y: 86 },
      kneeL: { x: 74, y: 114 }, footL: { x: 74, y: 142 },
      kneeR: { x: 86, y: 114 }, footR: { x: 86, y: 142 },
      elbowL: { x: 64, y: 66 }, handL: { x: 62, y: 88 },
      elbowR: { x: 96, y: 66 }, handR: { x: 98, y: 88 },
    }),
  },
  'plank': {
    prop: 'floor',
    arrow: { x1: 80, y1: 108, x2: 80, y2: 96 },
    labelStart: 'Tahan Lurus',
    labelPeak: 'Core Kencang',
    start: {
      head: { x: 126, y: 102 }, neck: { x: 112, y: 110 }, hip: { x: 74, y: 114 },
      kneeL: { x: 52, y: 128 }, footL: { x: 32, y: 146 },
      kneeR: { x: 54, y: 130 }, footR: { x: 34, y: 146 },
      elbowL: { x: 112, y: 142 }, handL: { x: 126, y: 144 },
      elbowR: { x: 116, y: 142 }, handR: { x: 130, y: 144 },
    },
    peak: {
      head: { x: 126, y: 98 }, neck: { x: 112, y: 106 }, hip: { x: 74, y: 108 },
      kneeL: { x: 52, y: 126 }, footL: { x: 32, y: 146 },
      kneeR: { x: 54, y: 128 }, footR: { x: 34, y: 146 },
      elbowL: { x: 112, y: 142 }, handL: { x: 126, y: 144 },
      elbowR: { x: 116, y: 142 }, handR: { x: 130, y: 144 },
    },
  },
  'crunch': {
    prop: 'floor',
    arrow: { x1: 72, y1: 118, x2: 92, y2: 98 },
    labelStart: 'Bahu Rendah',
    labelPeak: 'Gulung Core',
    start: {
      head: { x: 46, y: 134 }, neck: { x: 58, y: 138 }, hip: { x: 88, y: 142 },
      kneeL: { x: 108, y: 116 }, footL: { x: 126, y: 146 },
      kneeR: { x: 112, y: 118 }, footR: { x: 130, y: 146 },
      elbowL: { x: 42, y: 124 }, handL: { x: 48, y: 126 },
      elbowR: { x: 50, y: 124 }, handR: { x: 52, y: 128 },
    },
    peak: {
      head: { x: 68, y: 104 }, neck: { x: 66, y: 116 }, hip: { x: 88, y: 142 },
      kneeL: { x: 108, y: 116 }, footL: { x: 126, y: 146 },
      kneeR: { x: 112, y: 118 }, footR: { x: 130, y: 146 },
      elbowL: { x: 82, y: 108 }, handL: { x: 74, y: 104 },
      elbowR: { x: 86, y: 110 }, handR: { x: 76, y: 106 },
    },
  },
  'leg-raise': {
    prop: 'pullup-bar',
    arrow: { x1: 118, y1: 132, x2: 118, y2: 88 },
    labelStart: 'Kaki Lurus',
    labelPeak: 'Angkat 90°',
    start: {
      head: { x: 76, y: 48 }, neck: { x: 76, y: 62 }, hip: { x: 76, y: 98 },
      kneeL: { x: 74, y: 122 }, footL: { x: 74, y: 146 },
      kneeR: { x: 80, y: 122 }, footR: { x: 80, y: 146 },
      elbowL: { x: 64, y: 40 }, handL: { x: 60, y: 24 },
      elbowR: { x: 88, y: 40 }, handR: { x: 92, y: 24 },
    },
    peak: {
      head: { x: 76, y: 48 }, neck: { x: 76, y: 62 }, hip: { x: 76, y: 96 },
      kneeL: { x: 100, y: 92 }, footL: { x: 124, y: 88 },
      kneeR: { x: 102, y: 96 }, footR: { x: 126, y: 92 },
      elbowL: { x: 64, y: 40 }, handL: { x: 60, y: 24 },
      elbowR: { x: 88, y: 40 }, handR: { x: 92, y: 24 },
    },
  },
};

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpPoint(a: PosePoint, b: PosePoint, t: number): PosePoint {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

interface ExerciseIllustrationProps {
  pattern: MovementPattern;
  muscle: MuscleGroup;
  compact?: boolean;
  className?: string;
}

export function ExerciseIllustration({
  pattern,
  muscle,
  compact = false,
  className = '',
}: ExerciseIllustrationProps) {
  const spec = SPECS[pattern] ?? SPECS['squat'];
  const accent = MUSCLE_COLORS[muscle];
  const [phase, setPhase] = useState<0 | 1>(0);
  const [playing, setPlaying] = useState(!compact);
  const [t, setT] = useState(0);

  useEffect(() => {
    if (compact || !playing) return;
    let raf = 0;
    const start = performance.now();
    const duration = 2200;
    const tick = (now: number) => {
      const elapsed = (now - start) % duration;
      const raw = elapsed / duration;
      // Smooth sine wave 0 -> 1 -> 0 with slight pause at peak
      const val = 0.5 - 0.5 * Math.cos(raw * Math.PI * 2);
      setT(val);
      setPhase(val > 0.5 ? 1 : 0);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, compact]);

  const effectiveT = compact ? 0.65 : playing ? t : phase;
  const s = spec.start;
  const p = spec.peak;

  const pose: FigurePose = {
    head: lerpPoint(s.head, p.head, effectiveT),
    neck: lerpPoint(s.neck, p.neck, effectiveT),
    hip: lerpPoint(s.hip, p.hip, effectiveT),
    kneeL: lerpPoint(s.kneeL, p.kneeL, effectiveT),
    footL: lerpPoint(s.footL, p.footL, effectiveT),
    kneeR: lerpPoint(s.kneeR, p.kneeR, effectiveT),
    footR: lerpPoint(s.footR, p.footR, effectiveT),
    elbowL: lerpPoint(s.elbowL, p.elbowL, effectiveT),
    handL: lerpPoint(s.handL, p.handL, effectiveT),
    elbowR: lerpPoint(s.elbowR, p.elbowR, effectiveT),
    handR: lerpPoint(s.handR, p.handR, effectiveT),
  };

  const renderProps = () => {
    switch (spec.prop) {
      case 'bench':
        return (
          <g stroke="var(--text-muted)" strokeWidth="3" strokeLinecap="round">
            <line x1="34" y1="108" x2="108" y2="108" />
            <line x1="46" y1="108" x2="46" y2="148" />
            <line x1="96" y1="108" x2="96" y2="148" />
          </g>
        );
      case 'incline-bench':
        return (
          <g stroke="var(--text-muted)" strokeWidth="3" strokeLinecap="round">
            <line x1="48" y1="78" x2="90" y2="112" />
            <line x1="90" y1="112" x2="116" y2="112" />
            <line x1="68" y1="96" x2="68" y2="148" />
            <line x1="108" y1="112" x2="108" y2="148" />
          </g>
        );
      case 'pullup-bar':
        return (
          <g stroke="var(--text-muted)" strokeWidth="3.5" strokeLinecap="round">
            <line x1="30" y1="22" x2="130" y2="22" />
            <line x1="36" y1="22" x2="36" y2="148" opacity="0.25" />
            <line x1="124" y1="22" x2="124" y2="148" opacity="0.25" />
          </g>
        );
      case 'dip-bar':
        return (
          <g stroke="var(--text-muted)" strokeWidth="3" strokeLinecap="round">
            <line x1="56" y1="72" x2="104" y2="72" />
            <line x1="56" y1="72" x2="56" y2="148" opacity="0.45" />
            <line x1="104" y1="72" x2="104" y2="148" opacity="0.45" />
          </g>
        );
      case 'cable-high':
        return (
          <g stroke="var(--text-muted)" strokeWidth="2.5" strokeLinecap="round">
            <line x1="128" y1="18" x2="128" y2="148" opacity="0.35" />
            <line x1="80" y1="24" x2="128" y2="24" opacity="0.5" />
            <line x1="80" y1="24" x2={(pose.handL.x + pose.handR.x) / 2} y2={(pose.handL.y + pose.handR.y) / 2} strokeDasharray="3 3" stroke={accent} />
          </g>
        );
      case 'cable-mid':
        return (
          <g stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round">
            <line x1="18" y1="30" x2="18" y2="148" opacity="0.3" />
            <line x1="142" y1="30" x2="142" y2="148" opacity="0.3" />
            <line x1="18" y1="72" x2={pose.handL.x} y2={pose.handL.y} strokeDasharray="3 3" stroke={accent} />
            <line x1="142" y1="72" x2={pose.handR.x} y2={pose.handR.y} strokeDasharray="3 3" stroke={accent} />
          </g>
        );
      case 'cable-low':
        return (
          <g stroke="var(--text-muted)" strokeWidth="2.5" strokeLinecap="round">
            <line x1="138" y1="24" x2="138" y2="148" opacity="0.35" />
            <line x1="138" y1="100" x2={pose.handL.x} y2={pose.handL.y} strokeDasharray="3 3" stroke={accent} />
          </g>
        );
      case 'machine-leg':
        return (
          <g stroke="var(--text-muted)" strokeWidth="3" strokeLinecap="round">
            <line x1="38" y1="72" x2="58" y2="120" opacity="0.5" />
            <line x1="58" y1="120" x2="98" y2="120" opacity="0.5" />
            <line x1={pose.footL.x - 4} y1={pose.footL.y - 12} x2={pose.footL.x + 8} y2={pose.footL.y + 12} stroke={accent} strokeWidth="4" />
          </g>
        );
      default:
        return null;
    }
  };

  const renderWeights = () => {
    if (pattern === 'bench-press' || pattern === 'overhead-press' || pattern === 'bicep-curl' || pattern === 'barbell-row' || pattern === 'deadlift' || pattern === 'romanian-deadlift' || pattern === 'squat') {
      const cx = (pose.handL.x + pose.handR.x) / 2;
      const cy = (pose.handL.y + pose.handR.y) / 2;
      return (
        <g>
          <line x1={cx - 18} y1={cy} x2={cx + 18} y2={cy} stroke="var(--text-primary)" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
          <circle cx={cx} cy={cy} r="7.5" fill={accent} fillOpacity="0.88" stroke="var(--text-primary)" strokeWidth="1.5" />
          <circle cx={cx} cy={cy} r="2.2" fill="#fff" />
        </g>
      );
    }
    if (spec.prop === 'dumbbell' || spec.prop === 'incline-bench') {
      return (
        <g>
          <circle cx={pose.handL.x} cy={pose.handL.y} r="4.5" fill={accent} stroke="var(--text-primary)" strokeWidth="1.2" />
          <circle cx={pose.handR.x} cy={pose.handR.y} r="4.5" fill={accent} stroke="var(--text-primary)" strokeWidth="1.2" />
        </g>
      );
    }
    return null;
  };

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      <div
        className={`relative w-full overflow-hidden rounded-2xl border border-white/20 dark:border-white/10 ${
          compact ? 'aspect-square' : 'aspect-[4/3]'
        }`}
        style={{
          background: `radial-gradient(circle at 50% 35%, ${accent}22, transparent 72%), var(--surface-subtle)`,
        }}
      >
        <svg viewBox="0 0 160 160" className="h-full w-full">
          {/* Floor line */}
          <line x1="16" y1="150" x2="144" y2="150" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" opacity="0.35" />

          {/* Grid subtle dots for gym blueprint feel */}
          {!compact && (
            <g opacity="0.12" fill="var(--text-primary)">
              {[32, 64, 96, 128].map((x) =>
                [32, 64, 96, 128].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1" />)
              )}
            </g>
          )}

          {/* Equipment */}
          {renderProps()}

          {/* Back Limbs */}
          <g stroke="var(--figure-back)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <polyline points={`${pose.hip.x},${pose.hip.y} ${pose.kneeR.x},${pose.kneeR.y} ${pose.footR.x},${pose.footR.y}`} />
            <polyline points={`${pose.neck.x},${pose.neck.y} ${pose.elbowR.x},${pose.elbowR.y} ${pose.handR.x},${pose.handR.y}`} />
          </g>

          {/* Torso */}
          <line
            x1={pose.neck.x} y1={pose.neck.y} x2={pose.hip.x} y2={pose.hip.y}
            stroke={muscle === 'chest' || muscle === 'back' || muscle === 'core' ? accent : 'var(--figure-front)'}
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* Highlight dot on primary muscle area */}
          <circle
            cx={
              muscle === 'shoulders' ? pose.neck.x :
              muscle === 'chest' || muscle === 'back' ? lerp(pose.neck.x, pose.hip.x, 0.35) :
              muscle === 'core' ? lerp(pose.neck.x, pose.hip.x, 0.65) :
              muscle === 'glutes' ? pose.hip.x :
              muscle === 'quads' || muscle === 'hamstrings' ? lerp(pose.hip.x, pose.kneeL.x, 0.5) :
              muscle === 'calves' ? lerp(pose.kneeL.x, pose.footL.x, 0.5) :
              lerp(pose.neck.x, pose.elbowL.x, 0.65)
            }
            cy={
              muscle === 'shoulders' ? pose.neck.y :
              muscle === 'chest' || muscle === 'back' ? lerp(pose.neck.y, pose.hip.y, 0.35) :
              muscle === 'core' ? lerp(pose.neck.y, pose.hip.y, 0.65) :
              muscle === 'glutes' ? pose.hip.y :
              muscle === 'quads' || muscle === 'hamstrings' ? lerp(pose.hip.y, pose.kneeL.y, 0.5) :
              muscle === 'calves' ? lerp(pose.kneeL.y, pose.footL.y, 0.5) :
              lerp(pose.neck.y, pose.elbowL.y, 0.65)
            }
            r="9"
            fill={accent}
            opacity="0.28"
          />

          {/* Front Limbs */}
          <g strokeLinecap="round" strokeLinejoin="round" fill="none">
            <polyline
              points={`${pose.hip.x},${pose.hip.y} ${pose.kneeL.x},${pose.kneeL.y} ${pose.footL.x},${pose.footL.y}`}
              stroke={muscle === 'quads' || muscle === 'hamstrings' || muscle === 'glutes' || muscle === 'calves' ? accent : 'var(--figure-front)'}
              strokeWidth="8"
            />
            <polyline
              points={`${pose.neck.x},${pose.neck.y} ${pose.elbowL.x},${pose.elbowL.y} ${pose.handL.x},${pose.handL.y}`}
              stroke={muscle === 'biceps' || muscle === 'triceps' || muscle === 'shoulders' ? accent : 'var(--figure-front)'}
              strokeWidth="7.5"
            />
          </g>

          {/* Head */}
          <circle cx={pose.head.x} cy={pose.head.y} r="9" fill="var(--figure-front)" />

          {/* Weights / Barbell */}
          {renderWeights()}

          {/* Motion Arrow (in full mode) */}
          {!compact && (
            <g opacity="0.85">
              <defs>
                <marker id={`arrow-${pattern}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill={accent} />
                </marker>
              </defs>
              <line
                x1={spec.arrow.x1}
                y1={spec.arrow.y1}
                x2={spec.arrow.x2}
                y2={spec.arrow.y2}
                stroke={accent}
                strokeWidth="2.5"
                strokeDasharray="4 3"
                markerEnd={`url(#arrow-${pattern})`}
                markerStart={`url(#arrow-${pattern})`}
              />
            </g>
          )}
        </svg>

        {!compact && (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
            <span className="rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
              {phase === 0 ? `1. ${spec.labelStart}` : `2. ${spec.labelPeak}`}
            </span>
            <div className="flex items-center gap-1 rounded-full bg-black/45 p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setPhase(0);
                }}
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                  !playing && phase === 0 ? 'bg-white text-slate-900' : 'text-white/80 hover:text-white'
                }`}
              >
                Awal
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setPhase(1);
                }}
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                  !playing && phase === 1 ? 'bg-white text-slate-900' : 'text-white/80 hover:text-white'
                }`}
              >
                Puncak
              </button>
              <button
                type="button"
                onClick={() => setPlaying((prev) => !prev)}
                className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30"
                aria-label={playing ? 'Jeda animasi' : 'Putar animasi'}
              >
                {playing ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5 ml-0.5" />}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
