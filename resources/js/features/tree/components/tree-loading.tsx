export function TreeLoading() {
  return (
    <section
      aria-busy="true"
      aria-label="Загрузка дерева"
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="mb-6">
        <div className="h-8 w-28 animate-pulse rounded-lg bg-default-200" />

        <div className="mt-2 h-4 w-64 max-w-full animate-pulse rounded-md bg-default-100" />
      </div>

      <div
        className="
          flex
          min-h-[calc(100vh-180px)]
          flex-1
          flex-col
          overflow-hidden
          rounded-2xl
          border border-default-200
          bg-background
        "
      >
        <ToolbarSkeleton />

        <div
          className="
            relative
            h-[calc(100vh-260px)]
            min-h-[720px]
            flex-1
            overflow-hidden
            bg-default-50/20
          "
        >
          <TreeSkeleton />

          <span className="sr-only">Загрузка бинарного дерева...</span>
        </div>
      </div>
    </section>
  );
}

function ToolbarSkeleton() {
  return (
    <div
      className="
        flex
        min-h-[76px]
        shrink-0
        items-center
        gap-4
        border-b border-default-200
        bg-background
        px-5 py-3
      "
    >
      <div
        className="
          h-11
          min-w-0
          flex-1
          animate-pulse
          rounded-xl
          bg-default-100
          sm:max-w-[440px]
        "
      />

      <div
        className="
          h-11
          w-11
          shrink-0
          animate-pulse
          rounded-xl
          bg-default-100
          sm:w-32
        "
      />
    </div>
  );
}

function TreeSkeleton() {
  return (
    <svg
      viewBox="0 0 1200 720"
      preserveAspectRatio="xMidYMin meet"
      className="
        absolute
        inset-0
        h-full
        w-full
        animate-pulse
      "
      aria-hidden="true"
    >
      {/* Root -> level 2 */}
      <line
        x1="600"
        y1="138"
        x2="350"
        y2="315"
        stroke="var(--color-brand-action)"
        strokeOpacity="0.1"
        strokeWidth="2"
      />

      <line
        x1="600"
        y1="138"
        x2="850"
        y2="315"
        stroke="var(--color-brand-action)"
        strokeOpacity="0.1"
        strokeWidth="2"
      />

      {/* Left -> level 3 */}
      <line
        x1="350"
        y1="365"
        x2="220"
        y2="545"
        stroke="var(--color-brand-action)"
        strokeOpacity="0.1"
        strokeWidth="2"
      />

      <line
        x1="350"
        y1="365"
        x2="480"
        y2="545"
        stroke="var(--color-brand-action)"
        strokeOpacity="0.1"
        strokeWidth="2"
      />

      {/* Right -> level 3 */}
      <line
        x1="850"
        y1="365"
        x2="720"
        y2="545"
        stroke="var(--color-brand-action)"
        strokeOpacity="0.1"
        strokeWidth="2"
      />

      <line
        x1="850"
        y1="365"
        x2="980"
        y2="545"
        stroke="var(--color-brand-action)"
        strokeOpacity="0.1"
        strokeWidth="2"
      />

      {/* Root */}
      <SkeletonNode x={600} y={110} />

      {/* Level 2 */}
      <SkeletonNode x={350} y={340} />

      <SkeletonNode x={850} y={340} />

      {/* Level 3 */}
      <SkeletonNode x={220} y={570} />

      <SkeletonNode x={480} y={570} />

      <SkeletonNode x={720} y={570} />

      <SkeletonNode x={980} y={570} />
    </svg>
  );
}

type SkeletonNodeProps = {
  x: number;
  y: number;
};

function SkeletonNode({ x, y }: SkeletonNodeProps) {
  return <circle cx={x} cy={y} r="30" fill="var(--color-brand-action-soft)" />;
}
