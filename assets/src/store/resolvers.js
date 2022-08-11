import { dispatch } from '@wordpress/data';
import { fetchActionData } from './controls';

export function* getActionData() {
	try {
		const searchData = yield fetchActionData();
		console.log( searchData );
	} catch ( error ) {
		return dispatch( 'core/notices' ).createErrorNotice(
			error.message || 'Could not fetch todos.'
		);
	}
}
