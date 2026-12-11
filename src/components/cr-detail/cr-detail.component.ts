import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CrApiService } from '../../api/cr-api.service';
import { SessionService } from '../../session/session.service';
import { CrDetail, TimelineEntry } from '../../models/cr.models';
import { idle, loading, ViewState } from '../../common/view-state';
import { computeDiff, DiffRow } from '../diff.util';
import { formatMoney } from '../../common/money.util';

/**
 * Change Request DETAIL page: loads a CR and renders the diff/preview, the approval timeline, and
 * permission-aware Approve/Reject actions. `load`, the diff binding, and the template skeleton are
 * provided; the timeline ordering, permission gating, actions, and reject validation are yours.
 */
@Component({
	selector: 'app-cr-detail',
	standalone: true,
	imports: [CommonModule, ReactiveFormsModule],
	templateUrl: './cr-detail.component.html',
})
export class CrDetailComponent implements OnInit, OnChanges {
	@Input() id!: string;
	@Output() changed = new EventEmitter<void>();

	state: ViewState<CrDetail> = idle();
	submitting = false;
	actionError?: string;
	rejectControl = new FormControl('', { nonNullable: true, validators: [Validators.required] });

	constructor(private readonly api: CrApiService, private readonly session: SessionService) { }

	ngOnInit(): void {
		void this.load();
	}

	// Update the details section when clicking on the CR in the list
	ngOnChanges(changes: SimpleChanges): void {
		if (changes['id'] && !changes['id'].firstChange) {
			void this.load();
		}
	}

	async load(): Promise<void> {
		this.state = loading();
		this.actionError = undefined;
		try {
			const detail = await this.api.getChangeRequest(this.session.user, this.id);
			this.state = { status: 'loaded', data: detail };
		} catch (err) {
			this.state = { status: 'error', data: null, error: (err as Error).message };
		}
	}

	get detail(): CrDetail | null {
		return this.state.data;
	}

	get diff(): DiffRow[] {
		return this.detail ? computeDiff(this.detail.baselineLineItems, this.detail.proposedLineItems) : [];
	}

	/** Approval timeline, oldest-first. */
	get timeline(): TimelineEntry[] {
		return this.detail?.audit.sort((a, b) => a.at.localeCompare(b.at)) ?? [];
	}

	get isApprover(): boolean {
		return this.session.user.policies.some((p) => p === "cr_a_o") && this.session.user.orgCode == this.detail.orgCode;
	}

	/** Whether the current user may approve the loaded CR. */
	get canApprove(): boolean {
		return this.detail?.status === 'PENDING_APPROVAL' && this.isApprover;
	}

	get canReject(): boolean {
		return this.detail?.status === 'PENDING_APPROVAL' && this.isApprover;
	}

	fmt(amount: number): string {
		return this.detail ? formatMoney(amount, this.detail.currency) : String(amount);
	}

	async approveFail(): Promise<void> {
		this.api.failNext = true;
		await this.approve();
	}

	async approveSlow(): Promise<void> {
		this.api.latencyMs = 3000;
		await this.approve();
		this.api.latencyMs = 0;
	}

	async approve(): Promise<void> {
		this.submitting = true;
		this.actionError = undefined;
		try {
			let details = await this.api.approve(this.session.user, this.id, (new Date()).toISOString());
			// console.log(details);
			this.load();
			this.changed.emit();
		} catch (error) {
			// console.error(error);
			this.actionError = "Error: " + (error as Error).message;
		} finally {
			this.submitting = false;
		}
	}

	async rejectFail(): Promise<void> {
		this.api.failNext = true;
		await this.reject();
	}

	async rejectSlow(): Promise<void> {
		this.api.latencyMs = 3000;
		await this.reject();
		this.api.latencyMs = 0;
	}

	async reject(): Promise<void> {
		this.rejectControl.markAsTouched();
		if (this.rejectControl.invalid) {
			return;
		}
		this.submitting = true;
		this.actionError = undefined;
		try {
			await this.api.reject(this.session.user, this.id, (new Date()).toISOString(), this.rejectControl.value);
			await this.load();
			this.changed.emit();
		} catch (error) {
			// console.error(error);
			this.actionError = "Error: " + (error as Error).message;
		} finally {
			this.submitting = false;
		}
	}
}
