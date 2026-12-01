'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Camera, Plus, Star, X } from 'lucide-react';

interface GalleryPhoto {
  id: string;
  url: string;
  local: boolean;
}

interface ProfilePhotoGalleryProps {
  initialPhotoUrl?: string;
  maxPhotos?: number;
}

export function ProfilePhotoGallery({
  initialPhotoUrl = '',
  maxPhotos = 6,
}: ProfilePhotoGalleryProps) {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [primaryId, setPrimaryId] = useState('');
  const [feedback, setFeedback] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const photosRef = useRef<GalleryPhoto[]>([]);

  const updatePhotos = (next: GalleryPhoto[]) => {
    photosRef.current = next;
    setPhotos(next);
  };

  useEffect(() => {
    const initial = initialPhotoUrl
      ? [{ id: 'existing-primary', url: initialPhotoUrl, local: false }]
      : [];

    updatePhotos(initial);
    setPrimaryId(initial[0]?.id || '');
  }, [initialPhotoUrl]);

  useEffect(() => {
    return () => {
      photosRef.current.forEach((photo) => {
        if (photo.local) URL.revokeObjectURL(photo.url);
      });
    };
  }, []);

  const handleAddPhotos = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';

    if (!files.length) return;

    const availableSlots = maxPhotos - photos.length;

    if (availableSlots <= 0) {
      setFeedback(`You can add up to ${maxPhotos} photos.`);
      return;
    }

    const accepted: GalleryPhoto[] = [];

    for (const file of files) {
      if (!['image/jpeg', 'image/png'].includes(file.type)) {
        setFeedback('Only JPG and PNG photos are supported.');
        continue;
      }

      if (file.size > 2 * 1024 * 1024) {
        setFeedback(`${file.name} is larger than 2MB.`);
        continue;
      }

      if (accepted.length >= availableSlots) break;

      accepted.push({
        id: crypto.randomUUID(),
        url: URL.createObjectURL(file),
        local: true,
      });
    }

    if (accepted.length) {
      const next = [...photos, ...accepted];
      updatePhotos(next);

      if (!primaryId) setPrimaryId(accepted[0].id);
      setFeedback(
        `${accepted.length} photo${accepted.length > 1 ? 's' : ''} added to preview.`
      );
    }

    if (files.length > availableSlots) {
      setFeedback(`Your gallery can contain only ${maxPhotos} photos.`);
    }
  };

  const handleRemove = (photo: GalleryPhoto) => {
    if (photo.local) URL.revokeObjectURL(photo.url);

    const next = photos.filter((item) => item.id !== photo.id);
    updatePhotos(next);

    if (primaryId === photo.id) {
      setPrimaryId(next[0]?.id || '');
    }

    setFeedback('Photo removed from preview.');
  };

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-plum">Your photo gallery</h3>
          <p className="text-xs text-stone-500 mt-1">
            Show more of your personality.
          </p>
        </div>

        <span className="text-xs font-semibold text-wine bg-cream border border-blush px-3 py-1.5 rounded-full">
          {photos.length}/{maxPhotos} photos
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {photos.map((photo) => (
          <div
            key={photo.id}
            className={`relative aspect-[3/4] overflow-hidden rounded-2xl border-2 ${
              primaryId === photo.id
                ? 'border-rose shadow-md'
                : 'border-blush/50'
            }`}
          >
            <img
              src={photo.url}
              alt="Profile gallery photo"
              className="w-full h-full object-cover"
            />

            {primaryId === photo.id && (
              <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 bg-white/95 text-wine text-[10px] font-bold px-2 py-1 rounded-full shadow">
                <Star className="w-3 h-3 fill-current" />
                Main
              </span>
            )}

            {primaryId !== photo.id && (
              <button
                type="button"
                onClick={() => setPrimaryId(photo.id)}
                className="absolute bottom-2 left-2 bg-white/95 text-plum text-[10px] font-semibold px-2 py-1 rounded-full shadow hover:bg-cream"
              >
                Make main
              </button>
            )}

            <button
              type="button"
              onClick={() => handleRemove(photo)}
              aria-label="Remove photo"
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/95 text-rose flex items-center justify-center shadow hover:bg-rose hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}

        {photos.length < maxPhotos && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="aspect-[3/4] rounded-2xl border-2 border-dashed border-blush bg-cream/40 hover:bg-cream hover:border-rose/50 flex flex-col items-center justify-center gap-2 text-wine transition-colors"
          >
            <span className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
              <Plus className="w-5 h-5" />
            </span>
            <span className="text-xs font-semibold">Add photos</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg"
        multiple
        onChange={handleAddPhotos}
        className="hidden"
      />

      <div className="flex items-start gap-2 rounded-xl bg-cream/60 p-3">
        <Camera className="w-4 h-4 text-wine shrink-0 mt-0.5" />
        <p className="text-[11px] leading-relaxed text-stone-600">
          Add up to {maxPhotos} JPG or PNG photos. Each photo must be under
          2MB. Your main photo is the first one people see.
        </p>
      </div>

      {feedback && (
        <p role="status" className="text-xs font-medium text-wine">
          {feedback}
        </p>
      )}

      <p className="text-[11px] text-stone-400">
        Gallery preview only for now. Multiple-photo saving will be connected
        when we implement the complete photo management flow.
      </p>
    </section>
  );
}
