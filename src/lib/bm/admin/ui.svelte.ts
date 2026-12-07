/* ============================================================
   Bitcoin Magazine store admin — toasts and the confirm step.
   Toasts are short and in the past tense ("Label made",
   "Refunded BM-11471"). Every irreversible one-tap action goes
   through confirm(), which resolves true or false.
   ============================================================ */

export interface Toast { id: number; text: string; tone: 'ok' | 'err' }
export interface ConfirmAsk { title: string; body: string; action: string; danger?: boolean; resolve: (ok: boolean) => void }

class Ui {
	toasts = $state<Toast[]>([]);
	ask = $state<ConfirmAsk | null>(null);
	#n = 0;

	toast(text: string, tone: Toast['tone'] = 'ok') {
		const id = ++this.#n;
		this.toasts.push({ id, text, tone });
		setTimeout(() => (this.toasts = this.toasts.filter((t) => t.id !== id)), 3200);
	}
	confirm(o: Omit<ConfirmAsk, 'resolve'>): Promise<boolean> {
		return new Promise((resolve) => (this.ask = { ...o, resolve }));
	}
	answer(ok: boolean) {
		this.ask?.resolve(ok);
		this.ask = null;
	}
}

export const ui = new Ui();
