import { render, StrictMode } from '@wordpress/element';
import App from './App';
import './store';

import './app.scss';

render(
	<StrictMode>
		<App />
	</StrictMode>,
	document.getElementById( 'wp-spot-search' )
);
