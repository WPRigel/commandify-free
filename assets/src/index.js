import { render } from '@wordpress/element';
import App from './App';
import { calculateContextBoost } from './utils/fuzzySearch';
import './styles/main.scss';

/** Public helpers for independently built Commandify add-ons. */
window.commandifyAPI = { version: 1, calculateContextBoost };

const rootElement = document.getElementById( 'commandify-root' );

if ( rootElement ) {
	render( <App />, rootElement );
}

