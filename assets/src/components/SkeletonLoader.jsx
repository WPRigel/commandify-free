/**
 * Skeleton Loader Component
 * Shows placeholder content while commands are loading
 * Provides better UX than a simple spinner
 */

function SkeletonCommandItem() {
	return (
		<div className="commandify-command commandify-skeleton">
			<div className="commandify-command-icon">
				<div className="commandify-skeleton-icon"></div>
			</div>
			<div className="commandify-command-content">
				<div className="commandify-skeleton-title"></div>
				<div className="commandify-skeleton-description"></div>
			</div>
		</div>
	);
}

function SkeletonLoader( { count = 5 } ) {
	return (
		<div className="commandify-results commandify-skeleton-container" aria-hidden="true">
			{Array.from( { length: count } ).map( ( _, index ) => (
				<SkeletonCommandItem key={index} />
			) )}
		</div>
	);
}

export default SkeletonLoader;
