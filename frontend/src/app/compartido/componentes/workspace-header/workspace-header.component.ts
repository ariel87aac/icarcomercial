import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { SessionUser } from '../../modelos';

@Component({
  selector: 'app-workspace-header',
  standalone: true,
  templateUrl: './workspace-header.component.html',
  styleUrl: './workspace-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspaceHeaderComponent {
  readonly title = input.required<string>();
  readonly user = input<SessionUser | null>(null);
  readonly menuRequested = output<void>();
  readonly logoutRequested = output<void>();
}
