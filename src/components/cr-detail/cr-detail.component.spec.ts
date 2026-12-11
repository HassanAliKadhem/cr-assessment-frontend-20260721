import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CrDetailComponent } from './cr-detail.component';
import { SessionService } from '../../session/session.service';
import { users } from '../../api/fixtures';
import { ReqUser } from '../../models/cr.models';

const flush = () => new Promise((r) => setTimeout(r, 0));

async function render(user: ReqUser, id: string): Promise<ComponentFixture<CrDetailComponent>> {
	TestBed.configureTestingModule({
		imports: [CrDetailComponent],
		providers: [{ provide: SessionService, useValue: { user } }],
	});
	await TestBed.compileComponents();
	const fixture = TestBed.createComponent(CrDetailComponent);
	fixture.componentInstance.id = id;
	fixture.detectChanges(); // ngOnInit -> load()
	await flush(); // let the mock API resolve
	fixture.detectChanges(); // render the loaded state
	return fixture;
}

describe('CrDetailComponent', () => {
	it('loads and renders the change request title', async () => {
		const fixture = await render(users.approver, 'CR-1');
		expect(fixture.nativeElement.querySelector('.cr-detail__header h2').textContent).toContain('Add 1 unit of SKU-A');
	});

	it('disables Approve for a read-only viewer on a pending CR', async () => {
		const fixture = await render(users.viewer, 'CR-1'); // viewer: cr_r_o only; CR-1 is PENDING_APPROVAL
		const approveBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.cr-actions__approve');
		expect(approveBtn.disabled).toBe(true);
	});

	it('check that reject requires a reason and button is disabled', async () => {
		const fixture = await render(users.approver, 'CR-1');
		await fixture.componentInstance.reject();
		fixture.detectChanges();
		expect(fixture.componentInstance.rejectControl.invalid).toBe(true);
		expect(fixture.nativeElement.querySelector(".cr-actions__reject-btn").disabled).toBe(true);
	});

	it('rejects when a reason is provided', async () => {
		const fixture = await render(users.approver, 'CR-1');
		fixture.nativeElement.querySelector('.cr-actions__reason').value = 'Not approved';
		fixture.nativeElement.querySelector('.cr-actions__reason').dispatchEvent(new Event('input', { bubbles: true }));
		fixture.detectChanges();
		await flush();
		fixture.detectChanges();
		fixture.nativeElement.querySelector('.cr-actions__reject-btn').click();
		await flush();
		fixture.detectChanges();
		expect(fixture.componentInstance.actionError).toBeUndefined();
		await flush();
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelector('.cr-status').textContent.trim()).toBe('REJECTED');
	});

	it('approve CR when button pressed', async () => {
		const fixture = await render(users.approver, 'CR-1');
		fixture.nativeElement.querySelector('.cr-actions__approve').click();
		await flush();
		fixture.detectChanges();
		expect(fixture.componentInstance.actionError).toBeUndefined();
		await flush();
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelector('.cr-status').textContent.trim()).toBe('APPROVED');
	});

	it('approve CR when slow button pressed', async () => {
		const fixture = await render(users.approver, 'CR-1');
		fixture.nativeElement.querySelectorAll('.cr-actions__approve')[2].click();
		await flush();
		fixture.detectChanges();
		expect(fixture.componentInstance.actionError).toBeUndefined();
		expect(fixture.nativeElement.querySelector('.cr-actions__loading')).toBeDefined();
		await flush();
		fixture.detectChanges();
		await new Promise(r => setTimeout(r, 7000));
		await flush();
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelector('.cr-status').textContent.trim()).toBe('APPROVED');
	}, 10000);

	it('rejects with loading text when slow', async () => {
		const fixture = await render(users.approver, 'CR-1');
		fixture.nativeElement.querySelector('.cr-actions__reason').value = 'Not approved';
		fixture.nativeElement.querySelector('.cr-actions__reason').dispatchEvent(new Event('input', { bubbles: true }));
		fixture.detectChanges();
		await flush();
		fixture.detectChanges();
		fixture.nativeElement.querySelectorAll('.cr-actions__reject-btn')[2].click();
		await flush();
		fixture.detectChanges();
		expect(fixture.componentInstance.actionError).toBeUndefined();
		expect(fixture.nativeElement.querySelector('.cr-actions__loading')).toBeDefined();
		await flush();
		fixture.detectChanges();
		await new Promise(r => setTimeout(r, 7000));
		await flush();
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelector('.cr-status').textContent.trim()).toBe('REJECTED');
	}, 10000);

	it('show error message when approve fails', async () => {
		const fixture = await render(users.approver, 'CR-1');
		fixture.nativeElement.querySelectorAll('.cr-actions__approve')[1].click();
		await flush();
		fixture.detectChanges();
		expect(fixture.componentInstance.actionError).toBeDefined();
	});

	it('show error message when reject fails', async () => {
		const fixture = await render(users.approver, 'CR-1');
		fixture.nativeElement.querySelector('.cr-actions__reason').value = 'Not approved';
		fixture.nativeElement.querySelector('.cr-actions__reason').dispatchEvent(new Event('input', { bubbles: true }));
		fixture.detectChanges();
		await flush();
		fixture.detectChanges();
		fixture.nativeElement.querySelectorAll('.cr-actions__reject-btn')[1].click();
		await flush();
		fixture.detectChanges();
		expect(fixture.componentInstance.actionError).toBeDefined();
	});
});