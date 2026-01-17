import React, { useState, useMemo, useEffect } from "react";
import { resolveProfileImageUrl, getInitials, getAvatarBackgroundClass } from "../../utils/imageUtils";
import { getProfilePhotoUrl } from "../../services/profileService";

const Avatar = ({ user, size = "w-8 h-8", type = "client", className = "" }) => {
  const [errored, setErrored] = useState(false);
  const [presignedUrl, setPresignedUrl] = useState(null);
  const rawValue = user?.profile_image_url || null;
  const imageUrl = useMemo(() => resolveProfileImageUrl(rawValue, type), [rawValue, type]);
  const initials = useMemo(() => getInitials(user?.prenom, user?.nom), [user?.prenom, user?.nom]);
  const bgClass = getAvatarBackgroundClass(type);
  const textClass = "text-white";

  // If the stored value is a MinIO key (e.g., profiles/agent-1/uuid.png), fetch a presigned URL
  useEffect(() => {
    const key = rawValue;
    if (!key) { setPresignedUrl(null); return; }
    const isFullUrl = typeof key === 'string' && (key.startsWith('http://') || key.startsWith('https://'));
    const isStaticUploads = typeof key === 'string' && key.startsWith('/uploads/');
    if (isFullUrl || isStaticUploads) { setPresignedUrl(null); return; }
    let cancelled = false;
    (async () => {
      try {
        const url = await getProfilePhotoUrl(key);
        if (!cancelled) setPresignedUrl(url);
      } catch {
        if (!cancelled) setPresignedUrl(null);
      }
    })();
    return () => { cancelled = true; };
  }, [rawValue]);

  // If a presigned URL arrives after an initial error, clear the error to retry render
  useEffect(() => {
    if (presignedUrl) {
      setErrored(false);
    }
  }, [presignedUrl]);

  const isMinioKey = rawValue && typeof rawValue === 'string' && !rawValue.startsWith('http') && !rawValue.startsWith('/uploads/');

  // While waiting for a presigned URL for MinIO keys, show initials without marking error
  if ((isMinioKey && !presignedUrl) || (!(presignedUrl || imageUrl) || errored)) {
    return (
      <div className={`${size} ${bgClass} rounded-full flex items-center justify-center ${textClass} text-xs font-semibold ${className}`}>
        {initials}
      </div>
    );
  }

  return (
    <img
      src={presignedUrl || imageUrl}
      alt={`${user?.prenom || ""} ${user?.nom || ""}`.trim() || "User"}
      className={`${size} rounded-full object-cover ${className}`}
      onError={() => setErrored(true)}
    />
  );
};

export default Avatar;