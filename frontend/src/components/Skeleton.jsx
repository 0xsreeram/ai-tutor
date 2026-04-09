export function SkeletonCard({ className = '' }) {
    return <div className={`bento-card shimmer ${className}`} />;
}

export function SkeletonLine({ width = '100%', className = '' }) {
    return <div className={`shimmer rounded-lg h-4 ${className}`} style={{ width }} />;
}

export function SkeletonLessonCard() {
    return (
        <div className="bento-card p-5">
            <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl shimmer flex-shrink-0" />
                <div className="flex-1 space-y-2">
                    <div className="shimmer rounded-lg h-5 w-3/4" />
                    <div className="shimmer rounded-lg h-4 w-full" />
                    <div className="flex gap-2 mt-3">
                        <div className="shimmer rounded-xl h-6 w-16" />
                        <div className="shimmer rounded-xl h-6 w-20" />
                        <div className="shimmer rounded-xl h-6 w-12" />
                    </div>
                </div>
            </div>
        </div>
    );
}

export function SkeletonStatCard() {
    return (
        <div className="stat-card indigo">
            <div className="shimmer rounded-xl h-9 w-9 mb-3" />
            <div className="shimmer rounded h-8 w-16 mb-2" />
            <div className="shimmer rounded h-3 w-20" />
        </div>
    );
}

export function SkeletonProjectCard() {
    return (
        <div className="bento-card p-6 space-y-3">
            <div className="shimmer rounded-lg h-6 w-3/4" />
            <div className="shimmer rounded-lg h-4 w-full" />
            <div className="shimmer rounded-lg h-4 w-2/3" />
            <div className="flex gap-2 mt-4">
                <div className="shimmer rounded-lg h-6 w-14" />
                <div className="shimmer rounded-lg h-6 w-14" />
                <div className="shimmer rounded-lg h-6 w-14" />
            </div>
        </div>
    );
}
