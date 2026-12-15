'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function SizeGuidePage() {
  const [roomType, setRoomType] = useState<'living' | 'bedroom' | 'dining' | 'hallway'>('living');
  const [widthFt, setWidthFt] = useState(12);
  const [lengthFt, setLengthFt] = useState(15);

  const area = widthFt * lengthFt;
  const recommended =
    roomType === 'hallway'
      ? { size: 'Runner (2.5×10 ft)', slug: 'all', note: 'Leaves 4–6 inches of bare floor on each side.' }
      : area < 100
      ? { size: '5×7 ft', slug: 'all', note: 'Ideal for compact rooms or under a coffee table.' }
      : area < 150
      ? { size: '6×9 ft', slug: 'all', note: 'Great for medium living rooms or queen beds.' }
      : area < 220
      ? { size: '8×10 ft', slug: 'living-room-carpet', note: 'Fits front legs of sofa or dining table for 6.' }
      : { size: '9×12 ft', slug: 'living-room-carpet', note: 'Anchors spacious living rooms, king beds, or dining for 8.' };

  const sizes = [
    { size: '5×7 ft', room: 'Compact bedrooms, study nooks, or under a coffee table' },
    { size: '6×9 ft', room: 'Medium living rooms or under a queen bed' },
    { size: '8×10 ft', room: 'Standard living rooms (front legs of sofa on rug) or dining for 6' },
    { size: '9×12 ft', room: 'Spacious living rooms, king beds, or dining tables for 8' },
    { size: '2.5×10 ft Runner', room: 'Hallways, entryways, and kitchen galleys' },
  ];

  return (
    <div className="pb-12">
      <div className="bg-geometric-pattern py-5 md:py-7 text-center">
        <div className="max-w-site mx-auto px-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">Carpet Size Guide &amp; Recommender</h1>
        </div>
      </div>
      <div className="fringe-divider" />

      <div className="max-w-[820px] mx-auto px-6 pt-8 space-y-6">
        {/* Interactive Recommender */}
        <div className="bg-white border border-cardBorder p-6 space-y-4">
          <h2 className="text-xl font-bold">Interactive Room Size Recommender</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Room Type</label>
              <select
                value={roomType}
                onChange={(e) => setRoomType(e.target.value as typeof roomType)}
                className="w-full p-2 border border-frameBorder text-sm bg-white"
              >
                <option value="living">Living Room</option>
                <option value="bedroom">Bedroom</option>
                <option value="dining">Dining Room</option>
                <option value="hallway">Hallway / Entryway</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Room Width (ft)</label>
              <input
                type="number"
                min={4}
                max={40}
                value={widthFt}
                onChange={(e) => setWidthFt(Number(e.target.value) || 4)}
                className="w-full p-2 border border-frameBorder text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Room Length (ft)</label>
              <input
                type="number"
                min={4}
                max={40}
                value={lengthFt}
                onChange={(e) => setLengthFt(Number(e.target.value) || 4)}
                className="w-full p-2 border border-frameBorder text-sm"
              />
            </div>
          </div>

          <div className="bg-pageBg border border-gold/40 p-4 flex items-center justify-between flex-wrap gap-4">
            <div>
              <span className="text-xs uppercase tracking-wider text-accent font-bold">
                Recommended Carpet Size
              </span>
              <strong className="block text-2xl mt-0.5">{recommended.size}</strong>
              <p className="text-xs text-brandMuted mt-0.5">{recommended.note}</p>
            </div>
            <Link href={`/collections/${recommended.slug}`} className="btn-primary text-xs">
              Shop {recommended.size} &rarr;
            </Link>
          </div>
        </div>

        {/* Reference Chart */}
        <div className="grid gap-4">
          {sizes.map((s) => (
            <div key={s.size} className="bg-white border border-cardBorder p-5">
              <h3 className="text-base font-bold mb-1">{s.size}</h3>
              <p className="text-sm text-brandMuted">{s.room}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
