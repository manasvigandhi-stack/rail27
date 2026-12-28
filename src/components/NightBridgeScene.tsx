import React from "react";

interface NightBridgeSceneProps {
  children?: React.ReactNode;
  className?: string;
}

export function NightBridgeScene({
  children,
  className = "",
}: NightBridgeSceneProps) {
  return (
    <div
      className={`relative min-h-dvh w-full overflow-x-hidden bg-[#0c0a0b] ${className}`}
    >
      {/* Full-bleed real close-up bridge photograph */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        <img
          src="/images/padlock_bridge.jpg"
          alt=""
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Foreground interactive content */}
      <div className="relative z-10 flex min-h-dvh flex-col">{children}</div>
    </div>
  );
}
