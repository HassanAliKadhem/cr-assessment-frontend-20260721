import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { SessionService } from '../session/session.service';
import { users } from '../api/fixtures';
import { ReqUser } from '../models/cr.models';

const flush = () => new Promise((r) => setTimeout(r, 0));

async function render(user: ReqUser): Promise<ComponentFixture<AppComponent>> {
	TestBed.configureTestingModule({
		imports: [AppComponent],
		providers: [{ provide: SessionService, useValue: { user } }],
	});
	await TestBed.compileComponents();
	const fixture = TestBed.createComponent(AppComponent);
	fixture.detectChanges(); // ngOnInit -> load()
	await flush(); // let the mock API resolve
	fixture.detectChanges(); // render the loaded/empty state
	return fixture;
}


describe('AppComponent', () => {
	it('updates details when a list row is clicked', async () => {
		const fixture = await render(users.approver);

		expect(fixture.nativeElement.querySelector('.cr-detail__header h2').textContent).toContain('Add 1 unit of SKU-A');

		const rows = fixture.nativeElement.querySelectorAll('.cr-list__row');
		(rows[1] as HTMLElement).click();
		await flush();
		fixture.detectChanges();
		await flush();
		fixture.detectChanges();

		expect(fixture.nativeElement.querySelector('.cr-detail__header h2').textContent).toContain('Replace SKU-B supplier');
	});
});
