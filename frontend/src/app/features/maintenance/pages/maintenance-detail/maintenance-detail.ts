import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Maintenance } from '../../services/maintenance';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-maintenance-detail',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  templateUrl: './maintenance-detail.html',
  styleUrls: ['./maintenance-detail.scss']
})
export class MaintenanceDetail implements OnInit {
  fileUrl: SafeResourceUrl | null = null;

  constructor(
    private route: ActivatedRoute,
    private maintenanceService: Maintenance,
    private sanitizer: DomSanitizer
  ) { }

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.maintenanceService.viewFile(id).subscribe(blob => {
        const url = URL.createObjectURL(blob);
        this.fileUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
      });
    }
  }
}
