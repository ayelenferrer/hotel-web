(() => {
	const ROOM_CATALOG = {
		'suite-junior': { label: 'Suite Junior', price: 120, capacity: 3 },
		business: { label: 'Business', price: 90, capacity: 3 },
		simple: { label: 'Simple', price: 75, capacity: 3 }
	};

	const SERVICE_PRICES = {
		desayuno: { label: 'Desayuno', pricePerGuestPerNight: 40 },
		estacionamiento: { label: 'Estacionamiento', pricePerNight: 35 },
		traslado: {
			label: 'Traslado Aeropuerto',
			tramoPrices: { ida: 45, vuelta: 45, ambos: 45 }
		},
		early: { label: 'Early Check-in', price: 20 },
		late: { label: 'Late Check-out', price: 20 }
	};

	function validateReservationRequest(input, reservations = [], currentUser = null, today = new Date()) {
		if (!currentUser) {
			return { ok: false, message: 'Necesitás iniciar sesión o registrarte antes de reservar.' };
		}

		const name = normalizeText(input.name || currentUser.name || '');
		const phone = normalizeText(input.phone || currentUser.phone || '');
		const email = normalizeEmail(currentUser.email || '');
		const guests = Number(input.guests);
		const paymentMethod = normalizeText(input.paymentMethod || '');
		const checkIn = normalizeText(input.checkIn || '');
		const checkOut = normalizeText(input.checkOut || '');
		const roomKey = normalizeText(input.roomKey || '');
		const room = ROOM_CATALOG[roomKey];
		const bedLabel = normalizeText(input.bedLabel || '');
		const comments = normalizeText(input.comments || '');
		const breakfast = Boolean(input.breakfast);
		const parking = Boolean(input.parking);
		const transfer = Boolean(input.transfer);
		const transferTramo = normalizeText(input.transferTramo || '');
		const transferTramoLabel = normalizeText(input.transferTramoLabel || '');
		const early = Boolean(input.early);
		const late = Boolean(input.late);

		if (!name || !phone) {
			return { ok: false, message: 'Completá nombre y teléfono para continuar con la reserva.' };
		}

		if (!roomKey || !room) {
			return { ok: false, message: 'Seleccioná un tipo de habitación válido.' };
		}

		if (!Number.isInteger(guests) || guests < 1) {
			return { ok: false, message: 'La cantidad de huéspedes debe ser al menos 1.' };
		}

		if (guests > room.capacity) {
			return { ok: false, message: `La habitación ${room.label} admite como máximo ${room.capacity} huésped/es.` };
		}

		if (!checkIn || !checkOut) {
			return { ok: false, message: 'Indicá las fechas de ingreso y salida.' };
		}

		const checkInDate = startOfLocalDay(parseInputDate(checkIn));
		const checkOutDate = startOfLocalDay(parseInputDate(checkOut));
		const todayDate = startOfLocalDay(today);

		if (checkInDate < todayDate) {
			return { ok: false, message: 'No se puede reservar con una fecha de ingreso anterior a la actual.' };
		}

		if (checkOutDate <= checkInDate) {
			return { ok: false, message: 'La estadía mínima es de una noche.' };
		}

		const nights = differenceInDays(checkInDate, checkOutDate);
		if (nights < 1) {
			return { ok: false, message: 'La estadía mínima es de una noche.' };
		}

		if (transfer && !transferTramo) {
			return { ok: false, message: 'Seleccioná un tramo para el servicio de traslado.' };
		}

		if (hasRoomConflict(reservations, roomKey, checkIn, checkOut)) {
			return { ok: false, message: 'No hay disponibilidad para la habitación elegida en esas fechas.' };
		}

		return {
			ok: true,
			data: {
				name,
				phone,
				email,
				guests,
				paymentMethod,
				checkIn,
				checkOut,
				nights,
				roomKey,
				bedLabel,
				comments,
				breakfast,
				parking,
				transfer,
				transferTramo,
				transferTramoLabel,
				early,
				late
			}
		};
	}

	function buildReservationDraft(data) {
		const room = ROOM_CATALOG[data.roomKey];
		const roomSubtotal = room.price * data.nights;
		const services = buildSelectedServices(data);
		const servicesSubtotal = services.reduce((sum, service) => sum + service.amount, 0);
		const total = roomSubtotal + servicesSubtotal;

		return {
			...data,
			roomLabel: room.label,
			roomPrice: room.price,
			roomSubtotal,
			services,
			servicesSubtotal,
			total,
			reservationCode: data.reservationCode || `RES-${Date.now().toString(36).toUpperCase()}`
		};
	}

	function buildSelectedServices(data) {
		const services = [];

		if (data.breakfast) {
			services.push({
				key: 'desayuno',
				label: SERVICE_PRICES.desayuno.label,
				detail: `${data.guests} huésped/es x ${data.nights} noche/s`,
				amount: SERVICE_PRICES.desayuno.pricePerGuestPerNight * data.guests * data.nights
			});
		}

		if (data.parking) {
			services.push({
				key: 'estacionamiento',
				label: SERVICE_PRICES.estacionamiento.label,
				detail: `${data.nights} noche/s`,
				amount: SERVICE_PRICES.estacionamiento.pricePerNight * data.nights
			});
		}

		if (data.transfer) {
			services.push({
				key: 'traslado',
				label: SERVICE_PRICES.traslado.label,
				detail: data.transferTramoLabel,
				amount: SERVICE_PRICES.traslado.tramoPrices[data.transferTramo]
			});
		}

		if (data.early) {
			services.push({
				key: 'early',
				label: SERVICE_PRICES.early.label,
				detail: 'Aplicado a la llegada',
				amount: SERVICE_PRICES.early.price
			});
		}

		if (data.late) {
			services.push({
				key: 'late',
				label: SERVICE_PRICES.late.label,
				detail: 'Aplicado a la salida',
				amount: SERVICE_PRICES.late.price
			});
		}

		return services;
	}

	function hasRoomConflict(reservations, roomKey, checkIn, checkOut) {
		const requestedStart = startOfLocalDay(parseInputDate(checkIn)).getTime();
		const requestedEnd = startOfLocalDay(parseInputDate(checkOut)).getTime();

		return reservations.some((reservation) => {
			if (reservation.status === 'cancelada') {
				return false;
			}

			if (reservation.room?.key !== roomKey) {
				return false;
			}

			const reservedStart = startOfLocalDay(parseInputDate(reservation.stay?.checkIn || reservation.checkIn)).getTime();
			const reservedEnd = startOfLocalDay(parseInputDate(reservation.stay?.checkOut || reservation.checkOut)).getTime();

			return requestedStart < reservedEnd && requestedEnd > reservedStart;
		});
	}

	function calculateCancellation(reservation, today = new Date()) {
		const checkInDate = startOfLocalDay(parseInputDate(reservation.stay?.checkIn || reservation.checkIn));
		const todayDate = startOfLocalDay(today);
		const noticeDays = Math.max(0, Math.round((checkInDate.getTime() - todayDate.getTime()) / 86400000));
		const cancellationRate = noticeDays > 3 ? 0.1 : 0.5;
		const totalAmount = Number(reservation.pricing?.total ?? reservation.total ?? 0);
		const cancellationCharge = Math.round(totalAmount * cancellationRate);

		return {
			noticeDays,
			cancellationRate,
			cancellationCharge,
			confirmationMessage: `La reserva tiene un cargo del ${Math.round(cancellationRate * 100)}% (${cancellationCharge}). ¿Deseás cancelarla?`
		};
	}

	function buildCancelledReservation(reservation, cancellation, timestamp = new Date().toISOString()) {
		return {
			...reservation,
			status: 'cancelada',
			cancellation: {
				cancelledAt: timestamp,
				noticeDays: cancellation.noticeDays,
				rate: cancellation.cancellationRate,
				charge: cancellation.cancellationCharge
			}
		};
	}

	function normalizeEmail(value) {
		return normalizeText(value).toLowerCase();
	}

	function normalizeText(value) {
		return String(value ?? '').trim();
	}

	function parseInputDate(value) {
		return new Date(`${value}T00:00:00`);
	}

	function startOfLocalDay(date) {
		return new Date(date.getFullYear(), date.getMonth(), date.getDate());
	}

	function differenceInDays(start, end) {
		return Math.round((end.getTime() - start.getTime()) / 86400000);
	}

	window.hotelReservationsCore = {
		ROOM_CATALOG,
		SERVICE_PRICES,
		validateReservationRequest,
		buildReservationDraft,
		hasRoomConflict,
		calculateCancellation,
		buildCancelledReservation,
		normalizeEmail,
		normalizeText,
		parseInputDate,
		startOfLocalDay,
		differenceInDays
	};
})();
