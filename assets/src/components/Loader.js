import { Spinner } from '@wordpress/components';

const Loader = () => {
	return (
		<div className='loading'>
			<Spinner />
		</div>
	);
};

export default Loader;
