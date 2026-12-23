'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  type LucideIcon,
  AlertTriangle,
  ArrowRight,
  BedDouble,
  Briefcase,
  CheckCircle2,
  Compass,
  MoveHorizontal,
  Ruler,
  Scissors,
  Sofa,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';

type RoomType = 'living' | 'bedroom' | 'dining' | 'hallway' | 'office';
type UnitMode = 'ft' | 'cm';

interface StandardSizeOption {
  id: string;
  label: string;
  widthFt: number;
  lengthFt: number;
  shape: 'rect' | 'runner' | 'round' | 'square';
  slug: string;
  areaSqFt: number;
  cmLabel: string;
  badge: string;
  bestFor: string;
  furnitureFit: string;
  categoryGroup: 'area' | 'runner' | 'shaped';
}

const STANDARD_SIZES: StandardSizeOption[] = [
  {
    id: '4x6',
    label: '4×6 ft',
    widthFt: 4,
    lengthFt: 6,
    shape: 'rect',
    slug: '4x6-ft-carpets',
    areaSqFt: 24,
    cmLabel: '122 × 183 cm',
    badge: 'Accent & Study',
    bestFor: 'Reading nooks, foyers, compact studies, or layered atop a larger jute weave',
    furnitureFit: 'Single accent chair + side table, or petite 2-seat loveseat front legs',
    categoryGroup: 'area',
  },
  {
    id: '5x8',
    label: '5×8 ft',
    widthFt: 5,
    lengthFt: 8,
    shape: 'rect',
    slug: '5x8-ft-carpets',
    areaSqFt: 40,
    cmLabel: '152 × 244 cm',
    badge: 'Compact Lounge',
    bestFor: 'Apartment living rooms, twin/single bedrooms, or compact 4-seat breakfast nooks',
    furnitureFit: 'Standard 3-seat sofa front legs or coffee table zone',
    categoryGroup: 'area',
  },
  {
    id: '6x9',
    label: '6×9 ft',
    widthFt: 6,
    lengthFt: 9,
    shape: 'rect',
    slug: '6x9-ft-carpets',
    areaSqFt: 54,
    cmLabel: '183 × 274 cm',
    badge: 'Queen Suite Fit',
    bestFor: 'Medium living rooms, Queen beds (lower two-thirds placement), and 4-seat dining tables',
    furnitureFit: '3-seat sofa + accent chair front legs, or Queen bed perimeter',
    categoryGroup: 'area',
  },
  {
    id: '8x10',
    label: '8×10 ft',
    widthFt: 8,
    lengthFt: 10,
    shape: 'rect',
    slug: '8x10-ft-carpets',
    areaSqFt: 80,
    cmLabel: '244 × 305 cm',
    badge: 'Most Popular',
    bestFor: 'Primary living rooms, Queen or King bedrooms, and 6-seater dining tables',
    furnitureFit: 'Sofa + armchairs (front legs on) or 6 dining chairs with slide-out margin',
    categoryGroup: 'area',
  },
  {
    id: '9x12',
    label: '9×12 ft',
    widthFt: 9,
    lengthFt: 12,
    shape: 'rect',
    slug: '9x12-ft-carpets',
    areaSqFt: 108,
    cmLabel: '274 × 366 cm',
    badge: 'Grand Living',
    bestFor: 'Spacious drawing rooms, King master suites, and 8-seater formal dining tables',
    furnitureFit: 'Full sectional + lounge chairs all-legs-on, or King bed + bench',
    categoryGroup: 'area',
  },
  {
    id: '10x14',
    label: '10×14 ft',
    widthFt: 10,
    lengthFt: 14,
    shape: 'rect',
    slug: '10x14-ft-carpets',
    areaSqFt: 140,
    cmLabel: '305 × 427 cm',
    badge: 'Villa & Banquet',
    bestFor: 'Open-plan villas, great rooms, double seating groups, and 10-seat banquet dining',
    furnitureFit: 'All-legs-on sofa, pair of lounge chairs, console, and side tables',
    categoryGroup: 'area',
  },
  {
    id: 'runner',
    label: 'Runner (2.5×10 ft)',
    widthFt: 2.5,
    lengthFt: 10,
    shape: 'runner',
    slug: 'runner-carpets',
    areaSqFt: 25,
    cmLabel: '76 × 305 cm',
    badge: 'Corridors & Galleys',
    bestFor: 'Hallways, long foyers, bedside flanks, and kitchen gallery walkways',
    furnitureFit: 'Leaves 4–6 in (10–15 cm) of bare floor along both corridor walls',
    categoryGroup: 'runner',
  },
  {
    id: 'round',
    label: 'Round (4–8 ft Dia)',
    widthFt: 6,
    lengthFt: 6,
    shape: 'round',
    slug: 'round-carpets',
    areaSqFt: 28,
    cmLabel: '122–244 cm Dia',
    badge: 'Architectural Focus',
    bestFor: 'Circular entry foyers, bistro/round dining tables, and kids or curved nooks',
    furnitureFit: 'Select diameter at least 4 ft wider than a round dining table',
    categoryGroup: 'shaped',
  },
  {
    id: 'square',
    label: 'Square (4×4 to 8×8 ft)',
    widthFt: 6,
    lengthFt: 6,
    shape: 'square',
    slug: 'shaped-carpets',
    areaSqFt: 36,
    cmLabel: '122–244 cm Sq',
    badge: 'Balanced Symmetry',
    bestFor: 'Square rooms, 4-chair conversational clusters, and square dining tables',
    furnitureFit: 'Symmetrical framing with equal 12–18 in perimeter border',
    categoryGroup: 'shaped',
  },
];

const ROOM_TABS: {
  id: RoomType;
  label: string;
  icon: LucideIcon;
  defaultWidth: number;
  defaultLength: number;
  defaultSetup: string;
  setups: { id: string; label: string; hint: string }[];
}[] = [
  {
    id: 'living',
    label: 'Living Room',
    icon: Sofa,
    defaultWidth: 12,
    defaultLength: 15,
    defaultSetup: 'front-legs',
    setups: [
      { id: 'front-legs', label: 'Front Legs on Carpet', hint: 'Classic tailored look — anchors sofa & chairs' },
      { id: 'all-legs', label: 'All Legs on Carpet', hint: 'Grand floating island for open-plan spaces' },
      { id: 'coffee-only', label: 'Center Coffee Table', hint: 'Compact framing inside tight seating' },
    ],
  },
  {
    id: 'bedroom',
    label: 'Bedroom',
    icon: BedDouble,
    defaultWidth: 12,
    defaultLength: 14,
    defaultSetup: 'queen',
    setups: [
      { id: 'queen', label: 'Queen Bed (5×6.5 ft)', hint: '24+ in warm wool landing on 3 sides' },
      { id: 'king', label: 'King Bed (6×6.5 ft)', hint: 'Balanced wrap below nightstands' },
      { id: 'single', label: 'Single / Twin Bed', hint: 'Soft step-out framing for compact rooms' },
    ],
  },
  {
    id: 'dining',
    label: 'Dining Room',
    icon: UtensilsCrossed,
    defaultWidth: 11,
    defaultLength: 14,
    defaultSetup: '6-seat',
    setups: [
      { id: '4-seat', label: '4-Seater Table', hint: 'Allows 24–30 in chair slide clearance' },
      { id: '6-seat', label: '6-Seater Table', hint: 'Keeps pulled-out dining chairs on the pile' },
      { id: '8-seat', label: '8–10 Seater Banquet', hint: 'Generous estate dining perimeter' },
    ],
  },
  {
    id: 'hallway',
    label: 'Hallway & Foyer',
    icon: MoveHorizontal,
    defaultWidth: 4.5,
    defaultLength: 13,
    defaultSetup: 'corridor',
    setups: [
      { id: 'corridor', label: 'Long Corridor', hint: '4–6 in bare floor border on each wall' },
      { id: 'foyer', label: 'Wide Entry Foyer', hint: 'Welcoming centerpiece inside front entry' },
    ],
  },
  {
    id: 'office',
    label: 'Study / Office',
    icon: Briefcase,
    defaultWidth: 10,
    defaultLength: 12,
    defaultSetup: 'desk',
    setups: [
      { id: 'desk', label: 'Desk & Task Chair', hint: 'Chair rolls smoothly without catching edge' },
      { id: 'reading', label: 'Reading & Lounge', hint: 'Frames armchairs and console bookcase' },
    ],
  },
];

const QUICK_PRESETS = [
  { label: 'Apartment Living (10×12 ft)', room: 'living' as RoomType, w: 10, l: 12, setup: 'front-legs' },
  { label: 'Standard Lounge (12×15 ft)', room: 'living' as RoomType, w: 12, l: 15, setup: 'front-legs' },
  { label: 'King Master Suite (14×16 ft)', room: 'bedroom' as RoomType, w: 14, l: 16, setup: 'king' },
  { label: '6-Seat Dining (11×14 ft)', room: 'dining' as RoomType, w: 11, l: 14, setup: '6-seat' },
  { label: 'Gallery Hallway (4.5×13 ft)', room: 'hallway' as RoomType, w: 4.5, l: 13, setup: 'corridor' },
];

const PLAYBOOK_TABS = [
  {
    id: 'living',
    label: 'Living Room',
    headline: 'Anchor the Seating Conversation',
    rules: [
      'Front Legs On (Most Versatile): Rest the front two legs of your sofa and accent chairs at least 6–8 inches onto the carpet so the zone feels unified.',
      'All Legs On (Open Floor Plans): Ideal when seating floats away from walls; ensure at least 12–18 inches of bare floor around the room perimeter.',
      'Avoid the "Postage Stamp" Look: A small carpet stranded solely beneath the coffee table visually shrinks the room.',
    ],
    idealTitle: 'Ideal · Front or All Legs Anchored',
    avoidTitle: 'Avoid · Floating Undersized Carpet',
  },
  {
    id: 'bedroom',
    label: 'Bedroom',
    headline: 'Wake Up to Plush Wool Underfoot',
    rules: [
      'Two-Thirds Under the Bed: Lay the carpet perpendicular starting just in front of your nightstands so 24–30 inches extend along both sides and the foot.',
      'Queen Bed Rule: Choose 6×9 ft in snug bedrooms or 8×10 ft when you want extra width for a foot-of-bed bench.',
      'King Bed Rule: Pair with 8×10 ft minimum, or 9×12 ft for effortless luxury wrap on all three exposed sides.',
    ],
    idealTitle: 'Ideal · Starts Below Nightstands (24–30" Wrap)',
    avoidTitle: 'Avoid · Narrow Strip Barely Clearing Bed Frame',
  },
  {
    id: 'dining',
    label: 'Dining Room',
    headline: 'The 24-Inch Chair Pull-Out Rule',
    rules: [
      'Measure Your Table + 4 Feet: Add 24–30 inches to every side of the dining table so chair back legs never drop off the carpet edge while dining.',
      'Low-to-Medium Pile: Flatweave, Handloom, or compact 8–10mm Hand-Tufted New Zealand wool makes sliding chairs effortless and crumb care simple.',
      'Match Table Silhouette: Rectangular tables belong on 8×10 ft or 9×12 ft rectangles; circular bistro tables shine on 6 ft or 8 ft Round weaves.',
    ],
    idealTitle: 'Ideal · Pulled-Out Chairs Stay Inside Perimeter',
    avoidTitle: 'Avoid · Back Chair Legs Catching Carpet Edge',
  },
  {
    id: 'hallway',
    label: 'Hallways & Round',
    headline: 'Clean Borders & Architectural Flow',
    rules: [
      'Corridor Borders: Leave 4–6 inches of visible wood or stone floor between the runner edges and both walls—never jam carpet edge-to-edge.',
      'Door Swing Clearance: Verify floor-to-door clearance before ordering thick 12–14mm Hand-Tufted pile; choose Handloom/Flatweave (6–8mm) under tight doors.',
      'Entry Foyers: Center a Round or Square piece inside wide foyers, keeping 12+ inches from walls and adjacent doors.',
    ],
    idealTitle: 'Ideal · 4–6" Visible Floor Margin on All Sides',
    avoidTitle: 'Avoid · Runner Pinched Against Baseboards or Doors',
  },
] as const;

function ftToCm(ft: number): number {
  return Math.round(ft * 30.48);
}

function getSizeOption(id: string): StandardSizeOption {
  return STANDARD_SIZES.find((s) => s.id === id) || STANDARD_SIZES[3];
}

function recommendForRoom(
  roomType: RoomType,
  setup: string,
  roomW: number,
  roomL: number
): { primary: StandardSizeOption; alternate: StandardSizeOption; note: string; customNeeded: boolean } {
  const shortSide = Math.min(roomW, roomL);
  const longSide = Math.max(roomW, roomL);
  const area = roomW * roomL;

  if (roomType === 'hallway') {
    if (setup === 'foyer' && shortSide >= 7 && longSide >= 7) {
      const round = getSizeOption('round');
      const sq = getSizeOption('square');
      return {
        primary: round,
        alternate: sq,
        note: 'Centers cleanly inside a generous entry foyer with clear door swing margins.',
        customNeeded: shortSide > 14,
      };
    }
    const runner = getSizeOption('runner');
    const smallRect = getSizeOption('4x6');
    return {
      primary: runner,
      alternate: smallRect,
      note: 'Leaves balanced bare floor on both sides while protecting high-traffic paths.',
      customNeeded: shortSide < 3.2 || longSide > 14,
    };
  }

  if (roomType === 'bedroom') {
    if (setup === 'king') {
      if (shortSide >= 13 && longSide >= 15) {
        return {
          primary: getSizeOption('9x12'),
          alternate: getSizeOption('8x10'),
          note: 'Frames a King bed and foot bench with generous soft landing along both sides.',
          customNeeded: false,
        };
      }
      return {
        primary: getSizeOption('8x10'),
        alternate: getSizeOption('9x12'),
        note: 'Laid perpendicular beneath the lower two-thirds of a King bed for balanced warmth.',
        customNeeded: shortSide < 10.5,
      };
    }
    if (setup === 'single') {
      return area >= 120
        ? {
            primary: getSizeOption('6x9'),
            alternate: getSizeOption('5x8'),
            note: 'Creates a cozy play and step-out zone beside a twin or daybed.',
            customNeeded: false,
          }
        : {
            primary: getSizeOption('5x8'),
            alternate: getSizeOption('4x6'),
            note: 'Compact soft landing along the exposed side and foot of a single bed.',
            customNeeded: shortSide < 7,
          };
    }
    // queen
    if (shortSide >= 12 && longSide >= 14) {
      return {
        primary: getSizeOption('8x10'),
        alternate: getSizeOption('6x9'),
        note: 'Generous Queen suite border with 26–30 inches extending around sides and foot.',
        customNeeded: false,
      };
    }
    return {
      primary: getSizeOption('6x9'),
      alternate: getSizeOption('8x10'),
      note: 'Tailored under a Queen bed starting cleanly in front of your nightstands.',
      customNeeded: shortSide < 8.5,
    };
  }

  if (roomType === 'dining') {
    if (setup === '8-seat') {
      if (shortSide >= 13 && longSide >= 17) {
        return {
          primary: getSizeOption('10x14'),
          alternate: getSizeOption('9x12'),
          note: 'Gives 8–10 dining chairs plenty of smooth pull-out room without snagging edges.',
          customNeeded: false,
        };
      }
      return {
        primary: getSizeOption('9x12'),
        alternate: getSizeOption('10x14'),
        note: 'Supports an 8-seater dining table while keeping pulled chairs comfortably on pile.',
        customNeeded: shortSide < 11.5 || longSide < 14,
      };
    }
    if (setup === '4-seat') {
      if (shortSide >= 10 && longSide >= 12) {
        return {
          primary: getSizeOption('6x9'),
          alternate: getSizeOption('8x10'),
          note: 'Leaves 24+ inches around a compact 4-seat dining table on all four sides.',
          customNeeded: false,
        };
      }
      return {
        primary: getSizeOption('5x8'),
        alternate: getSizeOption('6x9'),
        note: 'Snug 4-chair dining footprint; select Flatweave or Handloom for easy chair glide.',
        customNeeded: shortSide < 8.5,
      };
    }
    // 6-seat
    return shortSide >= 12 && longSide >= 15
      ? {
          primary: getSizeOption('9x12'),
          alternate: getSizeOption('8x10'),
          note: 'Extra generous clearance around a 6-seat table—zero chair leg overhang.',
          customNeeded: false,
        }
      : {
          primary: getSizeOption('8x10'),
          alternate: getSizeOption('6x9'),
          note: 'Classic fit for a 6-seater dining table with 24–30 in chair slide margin.',
          customNeeded: shortSide < 10.5,
        };
  }

  if (roomType === 'office') {
    if (setup === 'reading') {
      return area >= 140
        ? {
            primary: getSizeOption('8x10'),
            alternate: getSizeOption('6x9'),
            note: 'Anchors lounge chairs, ottoman, and side tables into a calm study sanctuary.',
            customNeeded: false,
          }
        : {
            primary: getSizeOption('6x9'),
            alternate: getSizeOption('5x8'),
            note: 'Warm underfoot framing for armchairs and a reading floor lamp.',
            customNeeded: false,
          };
    }
    return area >= 150
      ? {
          primary: getSizeOption('8x10'),
          alternate: getSizeOption('6x9'),
          note: 'Covers full desk footprint plus swivel chair roll zone with crisp margin.',
          customNeeded: false,
        }
      : {
          primary: getSizeOption('6x9'),
          alternate: getSizeOption('5x8'),
          note: 'Allows smooth desk chair roll back without slipping off the carpet border.',
          customNeeded: shortSide < 8,
        };
  }

  // Living room
  if (setup === 'coffee-only') {
    return area >= 130
      ? {
          primary: getSizeOption('5x8'),
          alternate: getSizeOption('6x9'),
          note: 'Frames the coffee table cleanly in tight layouts while keeping walkways unobstructed.',
          customNeeded: false,
        }
      : {
          primary: getSizeOption('4x6'),
          alternate: getSizeOption('5x8'),
          note: 'Compact accent weave ideal beneath a petite coffee table or loveseat.',
          customNeeded: false,
        };
  }

  if (setup === 'all-legs') {
    if (shortSide >= 13 && longSide >= 17) {
      return {
        primary: getSizeOption('10x14'),
        alternate: getSizeOption('9x12'),
        note: 'Encloses your full seating group completely on the carpet—perfect for open villas.',
        customNeeded: shortSide > 18 || longSide > 22,
      };
    }
    return {
      primary: getSizeOption('9x12'),
      alternate: getSizeOption('8x10'),
      note: 'All sofa & accent chair legs rest comfortably atop the weave with clean floor borders.',
      customNeeded: shortSide < 11.5,
    };
  }

  // front-legs default
  if (shortSide >= 13 && longSide >= 16) {
    return {
      primary: getSizeOption('9x12'),
      alternate: getSizeOption('8x10'),
      note: 'Spacious proportion for sectionals or sofa-plus-pair-of-chairs with 18+ in floor margin.',
      customNeeded: false,
    };
  }
  if (shortSide >= 10.5 && longSide >= 13) {
    return {
      primary: getSizeOption('8x10'),
      alternate: getSizeOption('9x12'),
      note: 'Fits front legs of sofa and side chairs while preserving a crisp perimeter walkway.',
      customNeeded: false,
    };
  }
  if (area >= 95) {
    return {
      primary: getSizeOption('6x9'),
      alternate: getSizeOption('8x10'),
      note: 'Balanced apartment proportion; rest sofa front legs 6–8 inches onto the carpet.',
      customNeeded: false,
    };
  }
  return {
    primary: getSizeOption('5x8'),
    alternate: getSizeOption('4x6'),
    note: 'Tailored to cozy living rooms without crowding doors or media consoles.',
    customNeeded: shortSide < 7,
  };
}

export const SizeGuideClient: React.FC = () => {
  const { siteMedia } = useStore();
  const [unit, setUnit] = useState<UnitMode>('ft');
  const [roomType, setRoomType] = useState<RoomType>('living');
  const [setup, setSetup] = useState<string>('front-legs');
  const [widthFt, setWidthFt] = useState<number>(12);
  const [lengthFt, setLengthFt] = useState<number>(15);
  const [previewAlt, setPreviewAlt] = useState<boolean>(false);
  const [playbookTab, setPlaybookTab] = useState<string>('living');
  const [chartFilter, setChartFilter] = useState<'all' | 'area' | 'runner' | 'shaped'>('all');

  const activeRoomConfig = ROOM_TABS.find((t) => t.id === roomType) || ROOM_TABS[0];

  const handleRoomSelect = (nextRoom: RoomType) => {
    const cfg = ROOM_TABS.find((t) => t.id === nextRoom)!;
    setRoomType(nextRoom);
    setSetup(cfg.defaultSetup);
    setWidthFt(cfg.defaultWidth);
    setLengthFt(cfg.defaultLength);
    setPreviewAlt(false);
    if (nextRoom !== 'office') {
      setPlaybookTab(nextRoom);
    }
  };

  const handlePreset = (p: (typeof QUICK_PRESETS)[number]) => {
    setRoomType(p.room);
    setSetup(p.setup);
    setWidthFt(p.w);
    setLengthFt(p.l);
    setPreviewAlt(false);
  };

  const rec = useMemo(
    () => recommendForRoom(roomType, setup, widthFt, lengthFt),
    [roomType, setup, widthFt, lengthFt]
  );

  const displayedSize = previewAlt ? rec.alternate : rec.primary;

  // Compute blueprint scaling inside 420x280 inner canvas
  const blueprint = useMemo(() => {
    const roomW = Math.max(4, widthFt);
    const roomL = Math.max(4, lengthFt);
    const orientMatch =
      (roomW <= roomL && displayedSize.widthFt <= displayedSize.lengthFt) ||
      (roomW > roomL && displayedSize.widthFt > displayedSize.lengthFt);
    const carpetW = orientMatch ? displayedSize.widthFt : displayedSize.lengthFt;
    const carpetL = orientMatch ? displayedSize.lengthFt : displayedSize.widthFt;

    const maxPxW = 330;
    const maxPxH = 220;
    const scale = Math.min(maxPxW / roomW, maxPxH / roomL);

    const rPxW = roomW * scale;
    const rPxH = roomL * scale;
    const rX = (440 - rPxW) / 2;
    const rY = (300 - rPxH) / 2;

    const clampedCarpetW = Math.min(carpetW, roomW - 0.3);
    const clampedCarpetL = Math.min(carpetL, roomL - 0.3);
    const cPxW = clampedCarpetW * scale;
    const cPxH = clampedCarpetL * scale;
    const cX = (440 - cPxW) / 2;
    const cY = (300 - cPxH) / 2;

    const sideMarginIn = Math.round(((roomW - carpetW) / 2) * 12);
    const endMarginIn = Math.round(((roomL - carpetL) / 2) * 12);
    const tooTight = sideMarginIn < 4 || endMarginIn < 4;

    return {
      roomW,
      roomL,
      carpetW,
      carpetL,
      rPxW,
      rPxH,
      rX,
      rY,
      cPxW,
      cPxH,
      cX,
      cY,
      sideMarginIn,
      endMarginIn,
      tooTight,
    };
  }, [widthFt, lengthFt, displayedSize]);

  const filteredChart = useMemo(() => {
    if (chartFilter === 'all') return STANDARD_SIZES;
    return STANDARD_SIZES.filter((s) => s.categoryGroup === chartFilter);
  }, [chartFilter]);

  const activePlaybook = PLAYBOOK_TABS.find((t) => t.id === playbookTab) || PLAYBOOK_TABS[0];

  const formatDim = (ftW: number, ftL: number) =>
    unit === 'ft'
      ? `${ftW} × ${ftL} ft`
      : `${ftToCm(ftW)} × ${ftToCm(ftL)} cm`;

  return (
    <div className="pb-16">
      {/* Header Banner */}
      <div className="bg-geometric-pattern py-7 md:py-10 text-center">
        <div className="max-w-site mx-auto px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-accent font-bold mb-2">
            <Compass size={13} />
            <span>Bhadohi Atelier • Room Proportion Guide</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-brandText">
            Carpet Size Guide &amp; Recommender
          </h1>
          <p className="text-sm sm:text-base text-brandMuted max-w-2xl mx-auto mt-2.5">
            Find your ideal carpet dimension before ordering. Preview scaled room clearances,
            furniture leg placement, and exact metric conversions tailored to Indian and global homes.
          </p>

          {/* Unit Toggle + Quick Presets */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <div className="inline-flex bg-white border border-frameBorder rounded-[3px] p-0.5 shadow-sm">
              <button
                type="button"
                onClick={() => setUnit('ft')}
                className={`px-3 py-1 text-xs font-semibold rounded-[2px] transition-colors ${
                  unit === 'ft' ? 'bg-headerBg text-white' : 'text-brandMuted hover:text-brandText'
                }`}
              >
                Feet (ft)
              </button>
              <button
                type="button"
                onClick={() => setUnit('cm')}
                className={`px-3 py-1 text-xs font-semibold rounded-[2px] transition-colors ${
                  unit === 'cm' ? 'bg-headerBg text-white' : 'text-brandMuted hover:text-brandText'
                }`}
              >
                Centimeters (cm)
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="fringe-divider" />

      {/* Main Studio Container */}
      <div className="max-w-site mx-auto px-4 sm:px-6 pt-8 md:pt-10 space-y-12 md:space-y-14">
        {/* Interactive Room Size Studio */}
        <section aria-labelledby="size-studio-heading">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5">
            <div>
              <span className="text-[11px] uppercase tracking-[0.18em] text-accent font-bold">
                Step 1 • Live Proportion Studio
              </span>
              <h2 id="size-studio-heading" className="text-2xl sm:text-3xl font-bold mt-0.5">
                Interactive Room Size Recommender
              </h2>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-brandMuted mr-1">Try preset:</span>
              {QUICK_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => handlePreset(p)}
                  className="text-[11px] px-2.5 py-1 bg-cardBg hover:bg-bannerBg border border-cardBorder rounded-[3px] text-brandText font-medium transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Controls */}
            <div className="lg:col-span-6 bg-white border border-cardBorder rounded-[4px] p-5 sm:p-6 flex flex-col justify-between space-y-5 shadow-sm">
              <div className="space-y-5">
                {/* Room Type Pills */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brandMuted mb-2">
                    1. Select Your Room
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {ROOM_TABS.map((tab) => {
                      const Icon = tab.icon;
                      const active = roomType === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => handleRoomSelect(tab.id)}
                          className={`flex items-center gap-2 px-3 py-2.5 rounded-[3px] border text-left text-xs font-semibold transition-all ${
                            active
                              ? 'bg-headerBg text-white border-headerBg shadow-sm'
                              : 'bg-pageBg text-brandText border-cardBorder hover:border-frameBorder'
                          }`}
                        >
                          <Icon size={15} className={active ? 'text-gold' : 'text-accent'} />
                          <span className="truncate">{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Room Furniture Setup */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brandMuted mb-2">
                    2. Furniture Layout / Bed or Table Size
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {activeRoomConfig.setups.map((s) => {
                      const active = setup === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setSetup(s.id);
                            setPreviewAlt(false);
                          }}
                          className={`p-2.5 rounded-[3px] border text-left transition-all ${
                            active
                              ? 'bg-cardBg border-accent ring-1 ring-accent/20'
                              : 'bg-white border-cardBorder hover:border-frameBorder'
                          }`}
                        >
                          <span className="block text-xs font-bold text-brandText">{s.label}</span>
                          <span className="block text-[11px] text-brandMuted mt-0.5 leading-snug">
                            {s.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Dimensions Inputs + Sliders */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1 mb-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-brandMuted">
                      3. Room Floor Dimensions
                    </label>
                    <span className="text-xs font-semibold text-brandText">
                      Floor Area: {(widthFt * lengthFt).toFixed(0)} sq. ft. ({(widthFt * lengthFt * 0.0929).toFixed(1)} m²)
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-pageBg border border-cardBorder p-4 rounded-[3px]">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-brandText">Width</span>
                        <span className="text-brandMuted font-medium">
                          {widthFt} ft ({ftToCm(widthFt)} cm)
                        </span>
                      </div>
                      <input
                        type="range"
                        min={roomType === 'hallway' ? 3 : 6}
                        max={30}
                        step={0.5}
                        value={widthFt}
                        onChange={(e) => setWidthFt(Number(e.target.value))}
                        aria-label="Room width slider"
                        className="w-full accent-[#800D18] cursor-pointer"
                      />
                      <input
                        type="number"
                        min={3}
                        max={40}
                        step={0.5}
                        value={widthFt}
                        onChange={(e) =>
                          setWidthFt(Math.max(3, Math.min(40, Number(e.target.value) || 4)))
                        }
                        aria-label="Room width in feet"
                        className="mt-2 w-full px-2.5 py-1.5 border border-frameBorder bg-white text-sm rounded-[3px]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-brandText">Length</span>
                        <span className="text-brandMuted font-medium">
                          {lengthFt} ft ({ftToCm(lengthFt)} cm)
                        </span>
                      </div>
                      <input
                        type="range"
                        min={6}
                        max={35}
                        step={0.5}
                        value={lengthFt}
                        onChange={(e) => setLengthFt(Number(e.target.value))}
                        aria-label="Room length slider"
                        className="w-full accent-[#800D18] cursor-pointer"
                      />
                      <input
                        type="number"
                        min={4}
                        max={45}
                        step={0.5}
                        value={lengthFt}
                        onChange={(e) =>
                          setLengthFt(Math.max(4, Math.min(45, Number(e.target.value) || 6)))
                        }
                        aria-label="Room length in feet"
                        className="mt-2 w-full px-2.5 py-1.5 border border-frameBorder bg-white text-sm rounded-[3px]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Golden Rule Tip */}
              <div className="border-t border-cardBorder pt-3.5 flex items-start gap-2.5 text-xs text-brandMuted">
                <Sparkles size={15} className="text-gold shrink-0 mt-0.5" />
                <p>
                  <strong className="text-brandText">Bhadohi Loom Golden Rule:</strong>{' '}
                  {siteMedia.sizeGuideConfig?.goldenRule ||
                    'Always leave 12–24 inches (30–60 cm) of bare floor along room walls—except corridors where 4–6 inches on each side keeps the runner framed cleanly.'}
                </p>
              </div>
            </div>

            {/* Right Scaled Blueprint & Recommendation Result */}
            <div className="lg:col-span-6 bg-white border border-cardBorder rounded-[4px] p-5 sm:p-6 flex flex-col justify-between space-y-5 shadow-sm">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <span className="text-[11px] uppercase tracking-[0.16em] text-accent font-bold">
                      Live Top-Down Floor Plan
                    </span>
                    <p className="text-xs text-brandMuted">
                      Room {formatDim(widthFt, lengthFt)} vs.{' '}
                      <strong className="text-brandText">{displayedSize.label}</strong> ({displayedSize.cmLabel})
                    </p>
                  </div>

                  {/* Compare Primary vs Alternate Toggle */}
                  <div className="flex flex-wrap max-w-full bg-pageBg border border-cardBorder rounded-[3px] p-0.5 gap-0.5">
                    <button
                      type="button"
                      onClick={() => setPreviewAlt(false)}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-[2px] transition-colors ${
                        !previewAlt
                          ? 'bg-accent text-white'
                          : 'text-brandMuted hover:text-brandText'
                      }`}
                    >
                      Best: {rec.primary.label.replace('Runner ', '').replace(' (4–8 ft Dia)', '')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewAlt(true)}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-[2px] transition-colors ${
                        previewAlt
                          ? 'bg-headerBg text-white'
                          : 'text-brandMuted hover:text-brandText'
                      }`}
                    >
                      Compare: {rec.alternate.label.replace('Runner ', '').replace(' (4–8 ft Dia)', '')}
                    </button>
                  </div>
                </div>

                {/* Scaled SVG Blueprint */}
                <div className="bg-pageBg border border-frameBorder/70 rounded-[3px] p-3 relative overflow-hidden">
                  <svg
                    viewBox="0 0 440 300"
                    className="w-full h-auto max-h-[270px] block"
                    role="img"
                    aria-label={`Scaled floor plan comparing ${widthFt} by ${lengthFt} foot room with ${displayedSize.label} carpet`}
                  >
                    <defs>
                      <pattern id="gridMinor" width="20" height="20" patternUnits="userSpaceOnUse">
                        <path
                          d="M 20 0 L 0 0 0 20"
                          fill="none"
                          stroke="#E2D5C1"
                          strokeWidth="0.6"
                        />
                      </pattern>
                    </defs>
                    <rect width="440" height="300" fill="url(#gridMinor)" />

                    {/* Outer Room Boundary */}
                    <rect
                      x={blueprint.rX}
                      y={blueprint.rY}
                      width={blueprint.rPxW}
                      height={blueprint.rPxH}
                      fill="#FAF7F2"
                      stroke="#392014"
                      strokeWidth="2.5"
                    />

                    {/* Carpet Footprint */}
                    {displayedSize.shape === 'round' ? (
                      <g>
                        <circle
                          cx={220}
                          cy={150}
                          r={Math.min(blueprint.cPxW, blueprint.cPxH) / 2}
                          fill="#E9DCC5"
                          stroke="#800D18"
                          strokeWidth="2"
                        />
                        <circle
                          cx={220}
                          cy={150}
                          r={Math.max(10, Math.min(blueprint.cPxW, blueprint.cPxH) / 2 - 7)}
                          fill="none"
                          stroke="#C58B38"
                          strokeWidth="1"
                          strokeDasharray="4 3"
                        />
                      </g>
                    ) : (
                      <g>
                        <rect
                          x={blueprint.cX}
                          y={blueprint.cY}
                          width={blueprint.cPxW}
                          height={blueprint.cPxH}
                          rx="2"
                          fill="#E9DCC5"
                          stroke="#800D18"
                          strokeWidth="2"
                        />
                        {/* Woven inner border */}
                        <rect
                          x={blueprint.cX + 6}
                          y={blueprint.cY + 6}
                          width={Math.max(8, blueprint.cPxW - 12)}
                          height={Math.max(8, blueprint.cPxH - 12)}
                          fill="none"
                          stroke="#C58B38"
                          strokeWidth="1"
                          strokeDasharray="4 3"
                        />
                      </g>
                    )}

                    {/* Schematic Furniture Silhouette matching RoomType */}
                    {roomType === 'living' && (
                      <g opacity="0.88">
                        {/* Sofa */}
                        <rect
                          x={220 - Math.min(blueprint.cPxW * 0.42, 68)}
                          y={blueprint.cY - (setup === 'all-legs' ? -10 : 12)}
                          width={Math.min(blueprint.cPxW * 0.84, 136)}
                          height={28}
                          rx="3"
                          fill="#392014"
                        />
                        {/* Coffee Table */}
                        <rect
                          x={220 - 30}
                          y={142}
                          width={60}
                          height={26}
                          rx="2"
                          fill="#FAF7F2"
                          stroke="#392014"
                          strokeWidth="1.5"
                        />
                        {/* Accent Chair */}
                        <rect
                          x={blueprint.cX + blueprint.cPxW - 22}
                          y={140}
                          width={26}
                          height={28}
                          rx="3"
                          fill="#6E5A4F"
                        />
                      </g>
                    )}

                    {roomType === 'bedroom' && (
                      <g opacity="0.88">
                        {/* Bed Headboard + Frame positioned starting above upper third */}
                        <rect
                          x={220 - 44}
                          y={Math.max(blueprint.rY + 8, blueprint.cY - 34)}
                          width={88}
                          height={Math.min(92, blueprint.cPxH * 0.72 + 24)}
                          rx="3"
                          fill="#FAF7F2"
                          stroke="#392014"
                          strokeWidth="2"
                        />
                        <rect
                          x={220 - 44}
                          y={Math.max(blueprint.rY + 8, blueprint.cY - 34)}
                          width={88}
                          height={8}
                          fill="#392014"
                        />
                        {/* Nightstands flanking headboard outside carpet */}
                        <rect
                          x={220 - 66}
                          y={Math.max(blueprint.rY + 8, blueprint.cY - 32)}
                          width={16}
                          height={16}
                          fill="#6E5A4F"
                        />
                        <rect
                          x={220 + 50}
                          y={Math.max(blueprint.rY + 8, blueprint.cY - 32)}
                          width={16}
                          height={16}
                          fill="#6E5A4F"
                        />
                      </g>
                    )}

                    {roomType === 'dining' && (
                      <g opacity="0.9">
                        {/* Dining Table */}
                        <rect
                          x={220 - Math.max(28, blueprint.cPxW * 0.28)}
                          y={150 - Math.max(22, blueprint.cPxH * 0.24)}
                          width={Math.max(56, blueprint.cPxW * 0.56)}
                          height={Math.max(44, blueprint.cPxH * 0.48)}
                          rx="3"
                          fill="#392014"
                        />
                        {/* Chair outlines inside carpet edge */}
                        {[-24, 24].map((dx) => (
                          <React.Fragment key={dx}>
                            <rect
                              x={220 + dx - 8}
                              y={150 - Math.max(22, blueprint.cPxH * 0.24) - 12}
                              width={16}
                              height={9}
                              rx="1"
                              fill="#800D18"
                            />
                            <rect
                              x={220 + dx - 8}
                              y={150 + Math.max(22, blueprint.cPxH * 0.24) + 3}
                              width={16}
                              height={9}
                              rx="1"
                              fill="#800D18"
                            />
                          </React.Fragment>
                        ))}
                      </g>
                    )}

                    {roomType === 'office' && (
                      <g opacity="0.88">
                        <rect
                          x={220 - 44}
                          y={150 - 30}
                          width={88}
                          height={28}
                          rx="2"
                          fill="#392014"
                        />
                        <circle cx={220} cy={170} r={12} fill="#6E5A4F" />
                      </g>
                    )}

                    {/* Dimension Text Labels */}
                    <text
                      x={220}
                      y={Math.max(14, blueprint.rY - 6)}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#392014"
                    >
                      Room Width: {widthFt} ft ({ftToCm(widthFt)} cm)
                    </text>
                    <text
                      x={Math.max(12, blueprint.rX - 8)}
                      y={150}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#392014"
                      transform={`rotate(-90 ${Math.max(12, blueprint.rX - 8)} 150)`}
                    >
                      Length: {lengthFt} ft
                    </text>

                    {/* Carpet Centered Size Pill */}
                    {(() => {
                      const pillW = Math.min(260, Math.max(120, displayedSize.label.length * 7 + 24));
                      return (
                        <>
                          <rect
                            x={220 - pillW / 2}
                            y={138}
                            width={pillW}
                            height={24}
                            rx="12"
                            fill="#800D18"
                          />
                          <text
                            x={220}
                            y={154}
                            textAnchor="middle"
                            fontSize="10"
                            fontWeight="700"
                            fill="#FFFFFF"
                          >
                            {displayedSize.label}
                          </text>
                        </>
                      );
                    })()}
                  </svg>

                  {/* Margin Telemetry Pills */}
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 text-brandMuted">
                      <Ruler size={13} className="text-accent" />
                      Floor border:{' '}
                      <strong className="text-brandText">
                        {Math.max(0, blueprint.sideMarginIn)} in
                      </strong>{' '}
                      sides ·{' '}
                      <strong className="text-brandText">
                        {Math.max(0, blueprint.endMarginIn)} in
                      </strong>{' '}
                      ends
                    </span>

                    {blueprint.tooTight || rec.customNeeded ? (
                      <span className="inline-flex items-center gap-1 text-accent font-semibold">
                        <AlertTriangle size={13} />
                        Tight margin — Custom Loom suggested
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-emerald-800 font-semibold">
                        <CheckCircle2 size={13} />
                        Balanced architectural clearance
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Final Recommendation Summary Box */}
              <div className="bg-pageBg border border-gold/45 rounded-[3px] p-4 space-y-3">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-accent font-bold">
                      {previewAlt ? 'Alternate Option' : 'Recommended Carpet Size'}
                    </span>
                    <div className="flex items-baseline gap-2.5 mt-0.5 flex-wrap">
                      <strong className="text-2xl sm:text-3xl font-serif text-brandText">
                        {displayedSize.label}
                      </strong>
                      <span className="text-xs font-medium text-brandMuted">
                        ({displayedSize.cmLabel} · {displayedSize.areaSqFt} sq. ft.)
                      </span>
                    </div>
                    <p className="text-xs text-brandMuted mt-1 leading-relaxed">
                      {previewAlt ? displayedSize.bestFor : rec.note}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <Link
                    href={`/collections/${displayedSize.slug}`}
                    className="btn-primary text-xs px-5 py-2.5"
                  >
                    Shop {displayedSize.label} <ArrowRight size={14} />
                  </Link>
                  <Link
                    href="/pages/custom-carpets"
                    className="btn-outline text-xs px-4 py-2.5 bg-white"
                  >
                    <Scissors size={13} /> Request Exact Custom Size
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Room-by-Room Designer Placement Playbook */}
        <section
          aria-labelledby="placement-playbook-heading"
          className="bg-cardBg border border-cardBorder rounded-[4px] p-5 sm:p-8"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-[11px] uppercase tracking-[0.18em] text-accent font-bold">
                Step 2 • Furniture Placement Rules
              </span>
              <h2 id="placement-playbook-heading" className="text-2xl sm:text-3xl font-bold mt-0.5">
                How Designers Place Carpets in Every Room
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {PLAYBOOK_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPlaybookTab(t.id)}
                  className={`px-3.5 py-2 rounded-[3px] text-xs font-semibold border transition-colors ${
                    playbookTab === t.id
                      ? 'bg-headerBg text-white border-headerBg'
                      : 'bg-white text-brandText border-frameBorder hover:border-accent'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Rules Copy */}
            <div className="lg:col-span-6 space-y-4">
              <h3 className="text-xl sm:text-2xl font-bold text-brandText">
                {activePlaybook.headline}
              </h3>
              <ul className="space-y-3">
                {activePlaybook.rules.map((rule) => (
                  <li
                    key={rule}
                    className="flex items-start gap-2.5 text-sm text-brandText bg-white/80 border border-cardBorder p-3.5 rounded-[3px]"
                  >
                    <CheckCircle2 size={16} className="text-accent shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Do vs Don't Visual Cards */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Ideal */}
              <div className="bg-white border border-emerald-700/30 rounded-[4px] p-4 flex flex-col justify-between">
                <div className="bg-pageBg border border-cardBorder rounded-[3px] p-3 mb-3">
                  <svg viewBox="0 0 200 130" className="w-full h-auto" aria-hidden="true">
                    <rect x="10" y="10" width="180" height="110" fill="#FAF7F2" stroke="#D5C3AA" strokeWidth="1.5" />
                    {activePlaybook.id === 'hallway' ? (
                      <>
                        <rect x="24" y="34" width="152" height="62" fill="#E9DCC5" stroke="#800D18" strokeWidth="2" />
                        <rect x="28" y="38" width="144" height="54" fill="none" stroke="#C58B38" strokeDasharray="3 3" />
                      </>
                    ) : (
                      <>
                        <rect x="28" y="24" width="144" height="86" fill="#E9DCC5" stroke="#800D18" strokeWidth="2" />
                        {activePlaybook.id === 'living' && (
                          <>
                            <rect x="46" y="18" width="108" height="22" rx="2" fill="#392014" />
                            <rect x="74" y="54" width="52" height="24" rx="2" fill="#FAF7F2" stroke="#392014" />
                            <rect x="148" y="50" width="22" height="28" rx="2" fill="#6E5A4F" />
                          </>
                        )}
                        {activePlaybook.id === 'bedroom' && (
                          <>
                            <rect x="64" y="14" width="72" height="74" rx="2" fill="#FAF7F2" stroke="#392014" strokeWidth="2" />
                            <rect x="64" y="14" width="72" height="8" fill="#392014" />
                            <rect x="44" y="14" width="14" height="14" fill="#6E5A4F" />
                            <rect x="142" y="14" width="14" height="14" fill="#6E5A4F" />
                          </>
                        )}
                        {activePlaybook.id === 'dining' && (
                          <>
                            <rect x="60" y="42" width="80" height="46" rx="2" fill="#392014" />
                            <rect x="72" y="30" width="14" height="8" fill="#800D18" />
                            <rect x="114" y="30" width="14" height="8" fill="#800D18" />
                            <rect x="72" y="92" width="14" height="8" fill="#800D18" />
                            <rect x="114" y="92" width="14" height="8" fill="#800D18" />
                          </>
                        )}
                      </>
                    )}
                  </svg>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                  <CheckCircle2 size={14} />
                  <span>{activePlaybook.idealTitle}</span>
                </div>
              </div>

              {/* Avoid */}
              <div className="bg-white border border-accent/25 rounded-[4px] p-4 flex flex-col justify-between">
                <div className="bg-pageBg border border-cardBorder rounded-[3px] p-3 mb-3">
                  <svg viewBox="0 0 200 130" className="w-full h-auto" aria-hidden="true">
                    <rect x="10" y="10" width="180" height="110" fill="#FAF7F2" stroke="#D5C3AA" strokeWidth="1.5" />
                    {activePlaybook.id === 'hallway' ? (
                      <rect x="12" y="18" width="176" height="94" fill="#E9DCC5" stroke="#800D18" strokeWidth="2" strokeDasharray="4 2" />
                    ) : (
                      <>
                        <rect x="68" y="48" width="64" height="38" fill="#E9DCC5" stroke="#800D18" strokeWidth="2" strokeDasharray="4 2" />
                        {activePlaybook.id === 'living' && (
                          <>
                            <rect x="46" y="18" width="108" height="22" rx="2" fill="#392014" />
                            <rect x="76" y="55" width="48" height="22" rx="2" fill="#FAF7F2" stroke="#392014" />
                            <rect x="150" y="50" width="22" height="28" rx="2" fill="#6E5A4F" />
                          </>
                        )}
                        {activePlaybook.id === 'bedroom' && (
                          <>
                            <rect x="64" y="14" width="72" height="74" rx="2" fill="#FAF7F2" stroke="#392014" strokeWidth="2" />
                            <rect x="64" y="14" width="72" height="8" fill="#392014" />
                          </>
                        )}
                        {activePlaybook.id === 'dining' && (
                          <>
                            <rect x="58" y="40" width="84" height="48" rx="2" fill="#392014" />
                            <rect x="72" y="24" width="14" height="10" fill="#800D18" />
                            <rect x="114" y="24" width="14" height="10" fill="#800D18" />
                            <rect x="72" y="94" width="14" height="10" fill="#800D18" />
                            <rect x="114" y="94" width="14" height="10" fill="#800D18" />
                          </>
                        )}
                      </>
                    )}
                  </svg>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-accent">
                  <AlertTriangle size={14} />
                  <span>{activePlaybook.avoidTitle}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Complete Bhadohi Looms Size Reference Matrix */}
        <section aria-labelledby="size-chart-heading">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-[11px] uppercase tracking-[0.18em] text-accent font-bold">
                Step 3 • Complete Dimension Catalog
              </span>
              <h2 id="size-chart-heading" className="text-2xl sm:text-3xl font-bold mt-0.5">
                Standard Carpet Dimensions &amp; Room Fit
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'All Shapes' },
                { id: 'area', label: 'Area Carpets (4×6 to 10×14)' },
                { id: 'runner', label: 'Runners' },
                { id: 'shaped', label: 'Round & Square' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setChartFilter(f.id as typeof chartFilter)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[3px] border transition-colors ${
                    chartFilter === f.id
                      ? 'bg-accent text-white border-accent'
                      : 'bg-white text-brandText border-cardBorder hover:border-frameBorder'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredChart.map((item) => {
              const isRecommended = item.id === rec.primary.id;
              return (
                <div
                  key={item.id}
                  className={`bg-white border rounded-[4px] p-5 flex flex-col justify-between transition-all hover:shadow-md ${
                    isRecommended
                      ? 'border-accent ring-1 ring-accent/20'
                      : 'border-cardBorder hover:border-frameBorder'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <span className="inline-block text-[10px] uppercase tracking-[0.14em] font-bold text-accent bg-pageBg border border-cardBorder px-2 py-0.5 rounded-[2px]">
                          {isRecommended ? 'Matches Your Room' : item.badge}
                        </span>
                        <h3 className="text-xl font-bold text-brandText mt-1.5">{item.label}</h3>
                        <p className="text-xs text-brandMuted font-medium">
                          {item.cmLabel} · {item.areaSqFt} sq. ft.
                        </p>
                      </div>

                      {/* Mini Proportional Footprint Glyph */}
                      <div
                        className="w-12 h-12 bg-pageBg border border-cardBorder rounded-[3px] flex items-center justify-center shrink-0"
                        aria-hidden="true"
                      >
                        {item.shape === 'round' ? (
                          <div className="w-7 h-7 rounded-full bg-bannerBg border border-accent" />
                        ) : item.shape === 'runner' ? (
                          <div className="w-3 h-9 bg-bannerBg border border-accent rounded-[1px]" />
                        ) : item.shape === 'square' ? (
                          <div className="w-7 h-7 bg-bannerBg border border-accent rounded-[1px]" />
                        ) : (
                          <div
                            className="bg-bannerBg border border-accent rounded-[1px]"
                            style={{
                              width: `${Math.min(34, 14 + item.widthFt * 1.9)}px`,
                              height: `${Math.min(38, 16 + item.lengthFt * 1.5)}px`,
                            }}
                          />
                        )}
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-brandText leading-relaxed">
                      {item.bestFor}
                    </p>
                    <p className="text-xs text-brandMuted mt-2 pt-2 border-t border-cardBorder">
                      <strong className="text-brandText">Furniture fit:</strong> {item.furnitureFit}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-cardBorder flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/collections/${item.slug}`}
                      className="text-xs font-bold text-accent hover:underline inline-flex items-center gap-1"
                    >
                      Browse {item.label} <ArrowRight size={13} />
                    </Link>
                    <Link
                      href="/pages/custom-carpets"
                      className="text-[11px] font-medium text-brandMuted hover:text-brandText"
                    >
                      Custom variation
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Pre-Order Tape Measure Checklist */}
        <section aria-labelledby="checklist-heading" className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white border border-cardBorder rounded-[4px] p-5 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-accent">
              Tip 01 • Painter&apos;s Tape Test
            </span>
            <h3 id="checklist-heading" className="text-lg font-bold text-brandText">
              Outline Your Floor Before Buying
            </h3>
            <p className="text-xs sm:text-sm text-brandMuted leading-relaxed">
              Mark the perimeter of an 8×10 ft or 9×12 ft carpet directly on your hardwood or marble
              using low-tack painter&apos;s tape. Walk around your sofa and dining chairs for 24 hours
              to verify sightlines.
            </p>
          </div>

          <div className="bg-white border border-cardBorder rounded-[4px] p-5 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-accent">
              Tip 02 • Door Swing &amp; Pile Depth
            </span>
            <h3 className="text-lg font-bold text-brandText">
              Match Thickness to Entry Doors
            </h3>
            <p className="text-xs sm:text-sm text-brandMuted leading-relaxed">
              Our Flatweave &amp; Handloom carpets measure 6–8mm, ideal beneath tight door frames.
              Hand-Tufted New Zealand wool ranges 10–14mm plus an optional 3mm anti-slip carpet pad.
            </p>
          </div>

          <div className="bg-white border border-cardBorder rounded-[4px] p-5 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-accent">
              Tip 03 • Measure Before Ordering
            </span>
            <h3 className="text-lg font-bold text-brandText">
              Confirm Exact Room Dimensions
            </h3>
            <p className="text-xs sm:text-sm text-brandMuted leading-relaxed">
              Since all orders are final sale and non-returnable, double-check your floor clearance
              using painter’s tape—or request a custom size or swatch before placing your order.
            </p>
          </div>
        </section>

        {/* Atelier Bespoke Loom CTA */}
        <section className="bg-headerBg text-white rounded-[4px] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <span className="text-[11px] uppercase tracking-[0.2em] text-gold font-bold">
              Bhadohi Custom Loom Service
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Need an In-Between Dimension Like 7×11 ft or 12×15 ft?
            </h2>
            <p className="text-xs sm:text-sm text-[#E9DCC5] leading-relaxed">
              Our master weavers craft any architectural rectangle, long corridor runner, arch, or
              oversized round diameter directly to your room plan—at zero extra customization fee.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/pages/custom-carpets"
              className="btn-primary bg-gold border-gold text-headerBg hover:bg-[#d89c45] hover:border-[#d89c45] text-xs px-6 py-3"
            >
              Design a Custom Size <ArrowRight size={14} />
            </Link>
            <Link
              href="/collections/all"
              className="btn-outline border-[#E9DCC5]/40 text-white hover:bg-white hover:text-headerBg text-xs px-5 py-3"
            >
              Explore All Carpets
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
