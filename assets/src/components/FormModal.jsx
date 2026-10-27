import { sanitizeHtml } from '../utils/htmlSanitizer';
import { useState, useEffect, useCallback } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { Modal, Button, TextControl, TextareaControl, SelectControl, CheckboxControl, ComboboxControl } from '@wordpress/components';

function FormModal( { form, command, onSubmit, onClose, isExecuting, updatedFieldValues } ) {
	const fields = form?.fields || [];
	const [ formData, setFormData ] = useState( {} );
	const [ errors, setErrors ] = useState( {} );
	const [ dynamicOptions, setDynamicOptions ] = useState( {} ); // For country-dependent state options
	const [ loadingStates, setLoadingStates ] = useState( {} ); // Loading state for dynamic fields

	// Keyboard scroll support for modal content
	useEffect( () => {
		const handleKeyDown = ( e ) => {
			// Only handle arrow keys when no input/select is focused
			const activeElement = document.activeElement;
			const isInputFocused = activeElement && (
				activeElement.tagName === 'INPUT' ||
				activeElement.tagName === 'TEXTAREA' ||
				activeElement.tagName === 'SELECT' ||
				activeElement.closest( '.components-combobox-control' )
			);

			if ( isInputFocused ) {
				return;
			}

			// Find the scrollable modal content
			const modalContent = document.querySelector( '.commandify-form-modal .components-modal__content' );
			if ( ! modalContent ) {
				return;
			}

			const scrollAmount = 60; // Pixels to scroll per key press

			if ( e.key === 'ArrowDown' ) {
				e.preventDefault();
				modalContent.scrollBy( { top: scrollAmount, behavior: 'smooth' } );
			} else if ( e.key === 'ArrowUp' ) {
				e.preventDefault();
				modalContent.scrollBy( { top: -scrollAmount, behavior: 'smooth' } );
			}
		};

		document.addEventListener( 'keydown', handleKeyDown );
		return () => document.removeEventListener( 'keydown', handleKeyDown );
	}, [] );

	useEffect( () => {
		const initialValues = {};
		const initialDynamicOptions = {};

		fields.forEach( ( field ) => {
			// Use updated field values if available (from previous successful submission)
			let initialValue = updatedFieldValues && updatedFieldValues[ field.name ] !== undefined
				? updatedFieldValues[ field.name ]
				: field.value;

			if ( initialValue === undefined && field.default !== undefined ) {
				initialValue = field.default;
			}

			if ( field.type === 'checkbox' ) {
				initialValue = Boolean( initialValue );
			} else {
				if ( initialValue === null || initialValue === undefined ) {
					initialValue = '';
				}

				if ( field.type === 'number' && initialValue !== '' ) {
					initialValue = String( initialValue );
				}
			}

			initialValues[ field.name ] = initialValue;

			// Initialize dynamic options for fields that depend on other fields
			if ( field.depends_on && field.options ) {
				initialDynamicOptions[ field.name ] = field.options;
			}
		} );

		setFormData( initialValues );
		setDynamicOptions( initialDynamicOptions );
		setErrors( {} );
	}, [ command, fields, updatedFieldValues ] );

	// Fetch states when country changes
	const fetchStates = useCallback( async ( countryCode, targetFieldName ) => {
		if ( ! countryCode || ! targetFieldName ) {
			return;
		}

		setLoadingStates( ( prev ) => ( { ...prev, [ targetFieldName ]: true } ) );

		try {
			const response = await fetch(
				`${ window.commandifyData?.apiUrl || '/wp-json/commandify/v1' }/woocommerce/states/${ countryCode }`,
				{
					headers: {
						'X-WP-Nonce': window.commandifyData?.nonce || '',
					},
				},
			);

			if ( ! response.ok ) {
				throw new Error( `HTTP error! status: ${ response.status }` );
			}

			const data = await response.json();

			if ( data.success ) {
				setDynamicOptions( ( prev ) => ( {
					...prev,
					[ targetFieldName ]: data.states || [],
				} ) );

				// If no states for this country, clear the state field value
				if ( ! data.has_states ) {
					setFormData( ( prev ) => ( {
						...prev,
						[ targetFieldName ]: '',
					} ) );
				}
			}
		} catch ( error ) {
			// Silent fail - state loading is optional
			if ( window.commandifyData?.debug ) {
				// eslint-disable-next-line no-console
				console.error( '[Commandify] Failed to fetch states:', error );
			}
		} finally {
			setLoadingStates( ( prev ) => ( { ...prev, [ targetFieldName ]: false } ) );
		}
	}, [] );

	// Apply dark mode to modal overlay
	useEffect( () => {
		const applyDarkMode = () => {
			// Find the modal overlay created by WordPress Modal component
			const modalOverlay = document.querySelector( '.components-modal__screen-overlay' );
			const paletteOverlay = document.querySelector( '.commandify-overlay' );

			if ( modalOverlay && paletteOverlay ) {
				const theme = paletteOverlay.getAttribute( 'data-commandify-theme' );
				if ( theme ) {
					modalOverlay.setAttribute( 'data-commandify-theme', theme );
				}
			}
		};

		// Apply immediately
		const timer = setTimeout( applyDarkMode, 10 );

		// Also watch for theme changes on the palette
		const observer = new MutationObserver( ( mutations ) => {
			mutations.forEach( ( mutation ) => {
				if ( mutation.type === 'attributes' && mutation.attributeName === 'data-commandify-theme' ) {
					applyDarkMode();
				}
			} );
		} );

		const paletteOverlay = document.querySelector( '.commandify-overlay' );
		if ( paletteOverlay ) {
			observer.observe( paletteOverlay, { attributes: true } );
		}

		return () => {
			clearTimeout( timer );
			observer.disconnect();
		};
	}, [] );

	// Focus first input
	useEffect( () => {
		const timer = setTimeout( () => {
			const firstInput = document.querySelector( '.commandify-form-modal input, .commandify-form-modal textarea, .commandify-form-modal select' );
			if ( firstInput && typeof firstInput.focus === 'function' ) {
				firstInput.focus();
				if ( typeof firstInput.select === 'function' && firstInput.tagName !== 'SELECT' ) {
					firstInput.select();
				}
			}
		}, 50 );

		return () => clearTimeout( timer );
	}, [ command?.id ] );

	const handleFieldChange = ( fieldName, value ) => {
		setFormData( ( prev ) => ( {
			...prev,
			[ fieldName ]: value,
		} ) );

		if ( errors[ fieldName ] ) {
			setErrors( ( prev ) => {
				const newErrors = { ...prev };
				delete newErrors[ fieldName ];
				return newErrors;
			} );
		}

		// Check if this field updates another field (e.g., country updates state)
		const field = fields.find( ( f ) => f.name === fieldName );
		if ( field?.updates ) {
			// Find the target field to check if it uses WooCommerce states
			const targetField = fields.find( ( f ) => f.name === field.updates );
			if ( targetField?.states_source === 'woocommerce' ) {
				fetchStates( value, field.updates );
			}
		}
	};

	const shouldShowField = ( field ) => {
		if ( ! field.show_if ) {
			return true;
		}

		const { field: watchField, value: watchValue, operator = 'equals' } = field.show_if;
		const watchFieldValue = formData[ watchField ];

		if ( operator === 'equals' ) {
			return watchFieldValue === watchValue || String( watchFieldValue ) === String( watchValue );
		}

		if ( operator === 'not_equals' ) {
			return watchFieldValue !== watchValue && String( watchFieldValue ) !== String( watchValue );
		}

		return true;
	};

	const validateForm = () => {
		const newErrors = {};

		fields.forEach( ( field ) => {
			if ( ! shouldShowField( field ) ) {
				return;
			}

			const fieldValue = formData[ field.name ];

			if ( field.required ) {
				const isEmptyString = typeof fieldValue === 'string' && fieldValue.trim() === '';
				const isEmpty = fieldValue === undefined || fieldValue === null || isEmptyString;

				if ( isEmpty ) {
					newErrors[ field.name ] = __( 'This field is required', 'commandify' );
					return;
				}
			}

			if ( field.type === 'email' && fieldValue ) {
				const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
				if ( ! emailRegex.test( fieldValue ) ) {
					newErrors[ field.name ] = __( 'Invalid email address', 'commandify' );
				}
			}

			if ( field.type === 'number' && fieldValue !== undefined && fieldValue !== null && fieldValue !== '' ) {
				const numValue = parseFloat( fieldValue );
				if ( isNaN( numValue ) ) {
					newErrors[ field.name ] = __( 'Must be a valid number', 'commandify' );
					return;
				}
				if ( field.min !== undefined && numValue < field.min ) {
					/* translators: %s: Minimum value */
					newErrors[ field.name ] = sprintf( __( 'Minimum value is %s', 'commandify' ), field.min );
				}
				if ( field.max !== undefined && numValue > field.max ) {
					/* translators: %s: Maximum value */
					newErrors[ field.name ] = sprintf( __( 'Maximum value is %s', 'commandify' ), field.max );
				}
			}
		} );

		setErrors( newErrors );
		return Object.keys( newErrors ).length === 0;
	};

	const handleSubmit = ( e ) => {
		e.preventDefault();

		if ( ! validateForm() ) {
			return;
		}

		onSubmit( formData );
	};

	const renderField = ( field ) => {
		const fallbackValue = field.value ?? field.default ?? '';
		const value = formData[ field.name ] ?? fallbackValue;
		const hasError = !! errors[ field.name ];

		switch ( field.type ) {
		case 'checkbox':
			return (
				<CheckboxControl
					checked={!! value}
					onChange={( val ) => handleFieldChange( field.name, val )}
					disabled={isExecuting}
				/>
			);

		case 'textarea':
			return (
				<TextareaControl
					value={value}
					onChange={( val ) => handleFieldChange( field.name, val )}
					placeholder={field.placeholder || ''}
					rows={field.rows || 4}
					disabled={isExecuting}
					className={hasError ? 'has-error' : ''}
				/>
			);

		case 'number':
			return (
				<TextControl
					type="number"
					value={value}
					onChange={( val ) => handleFieldChange( field.name, val )}
					placeholder={field.placeholder || ''}
					min={field.min}
					max={field.max}
					step={field.step}
					disabled={isExecuting}
					className={hasError ? 'has-error' : ''}
				/>
			);

		case 'email':
			return (
				<TextControl
					type="email"
					value={value}
					onChange={( val ) => handleFieldChange( field.name, val )}
					placeholder={field.placeholder || ''}
					disabled={isExecuting}
					className={hasError ? 'has-error' : ''}
				/>
			);

		case 'radio': {
			let options = [];

			if ( Array.isArray( field.options ) ) {
				options = field.options.map( ( option ) => {
					if ( typeof option === 'object' && option !== null ) {
						return {
							label: option.label ?? option.value ?? '',
							value: option.value ?? option.label ?? '',
						};
					}

					return {
						label: option,
						value: option,
					};
				} );
			} else if ( field.options && typeof field.options === 'object' ) {
				options = Object.entries( field.options ).map( ( [ optionValue, optionLabel ] ) => ( {
					label: optionLabel,
					value: optionValue,
				} ) );
			}

			return (
				<div className="commandify-radio-group">
					{options.map( ( option ) => (
						<label
							key={option.value}
							className={`commandify-radio-option ${ value === option.value ? 'is-selected' : '' }`}
						>
							<input
								type="radio"
								name={field.name}
								value={option.value}
								checked={value === option.value}
								onChange={( e ) => handleFieldChange( field.name, e.target.value )}
								disabled={isExecuting}
							/>
							<span className="commandify-radio-label">{option.label}</span>
						</label>
					) )}
				</div>
			);
		}

		case 'select': {
			let options = [];

			if ( Array.isArray( field.options ) ) {
				options = field.options.map( ( option ) => {
					if ( typeof option === 'object' && option !== null ) {
						return {
							label: option.label ?? option.value ?? '',
							value: option.value ?? option.label ?? '',
						};
					}

					return {
						label: option,
						value: option,
					};
				} );
			} else if ( field.options && typeof field.options === 'object' ) {
				options = Object.entries( field.options ).map( ( [ optionValue, optionLabel ] ) => ( {
					label: optionLabel,
					value: optionValue,
				} ) );
			}

			const placeholderOption = field.placeholder
				? [ { label: field.placeholder, value: '' } ]
				: [];

			return (
				<SelectControl
					value={value}
					options={[ ...placeholderOption, ...options ]}
					onChange={( val ) => handleFieldChange( field.name, val )}
					disabled={isExecuting}
					className={hasError ? 'has-error' : ''}
				/>
			);
		}

		case 'searchable_select': {
			// Use dynamic options if available (for dependent fields like state)
			const fieldOptions = field.depends_on && dynamicOptions[ field.name ]
				? dynamicOptions[ field.name ]
				: ( field.options || [] );

			// Format options for ComboboxControl
			let comboboxOptions = [];
			if ( Array.isArray( fieldOptions ) ) {
				comboboxOptions = fieldOptions.map( ( option ) => {
					if ( typeof option === 'object' && option !== null ) {
						return {
							label: option.label ?? option.value ?? '',
							value: option.value ?? option.label ?? '',
						};
					}
					return { label: option, value: option };
				} );
			}

			const isLoading = loadingStates[ field.name ];
			const isEmpty = comboboxOptions.length === 0;

			// If dependent field has no options (e.g., country with no states), show text input
			if ( field.depends_on && isEmpty && ! isLoading ) {
				return (
					<TextControl
						value={value}
						onChange={( val ) => handleFieldChange( field.name, val )}
						placeholder={field.placeholder || ''}
						disabled={isExecuting}
						className={hasError ? 'has-error' : ''}
					/>
				);
			}

			return (
				<div className={`commandify-searchable-select ${ isLoading ? 'is-loading' : '' }`}>
					<ComboboxControl
						value={value}
						options={comboboxOptions}
						onChange={( val ) => handleFieldChange( field.name, val || '' )}
						disabled={isExecuting || isLoading}
						className={hasError ? 'has-error' : ''}
						__nextHasNoMarginBottom
					/>
					{isLoading && (
						<span className="commandify-searchable-select-loading">
							<span className="dashicons dashicons-update spin"></span>
						</span>
					)}
				</div>
			);
		}

		case 'url':
		case 'text':
		default:
			return (
				<TextControl
					type={field.type === 'url' ? 'url' : 'text'}
					value={value}
					onChange={( val ) => handleFieldChange( field.name, val )}
					placeholder={field.placeholder || ''}
					disabled={isExecuting}
					className={hasError ? 'has-error' : ''}
				/>
			);
		}
	};

	// Get modal size class and style
	const sizeClass = form.size ? `commandify-form-modal--${ form.size }` : '';

	// Map size to width for inline style fallback
	const sizeWidths = {
		small: 400,
		medium: 520,
		large: 680,
		xlarge: 800,
	};
	const modalStyle = form.size && sizeWidths[ form.size ]
		? { width: sizeWidths[ form.size ], maxWidth: '95vw' }
		: {};

	return (
		<Modal
			title={form.title || command.title}
			onRequestClose={isExecuting ? undefined : onClose}
			isDismissible={! isExecuting}
			className={`commandify-form-modal ${ sizeClass }`.trim()}
			style={modalStyle}
		>
			{form.description && (
				<p className="commandify-form-description">
					{form.description}
				</p>
			)}

			{form.content_html && (
				<div
					className="commandify-form-content-html"
					dangerouslySetInnerHTML={{ __html: sanitizeHtml( form.content_html ) }}
				/>
			)}

			<form onSubmit={handleSubmit}>
				{fields.map( ( field ) => {
					if ( ! shouldShowField( field ) ) {
						return null;
					}

					return (
						<div key={field.name} className="commandify-form-field-group">
							<label className="commandify-form-field-label">
								{field.label}
								{field.required && <span className="commandify-form-required"> *</span>}
							</label>
							{renderField( field )}
							{errors[ field.name ] && (
								<div className="commandify-form-field-error">
									{errors[ field.name ]}
								</div>
							)}
							{field.help && (
								<div className="commandify-form-field-help">
									{field.help}
								</div>
							)}
						</div>
					);
				} )}

				<div className="commandify-form-actions">
					{form.content_html && fields.length === 0 ? (
						// Content-only modal (has HTML content but no fields) - just show Close button
						<Button
							variant="primary"
							onClick={onClose}
						>
							{form.close_text || __( 'Close', 'commandify' )}
						</Button>
					) : (
						// Form modal or confirmation modal - show Cancel/Submit buttons
						<>
							<Button
								variant="secondary"
								onClick={onClose}
								disabled={isExecuting}
							>
								{__( 'Cancel', 'commandify' )}
							</Button>
							<Button
								variant="primary"
								type="submit"
								disabled={isExecuting}
								isBusy={isExecuting}
							>
								{form.submit_text || __( 'Submit', 'commandify' )}
							</Button>
						</>
					)}
				</div>
			</form>
		</Modal>
	);
}

export default FormModal;

