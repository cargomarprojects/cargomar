import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { MarqueeService } from '../services/marquee.service';

@Component({
  selector: 'app-marquee',
  templateUrl: './marquee.component.html',
  providers: [MarqueeService]
})
export class MarqueeComponent implements OnInit {
  title = 'Marquee Text';

  @Input() menuid: string = '';
  @Input() type: string = '';
  menu_record: any;

  loading = false;
  ErrorMessage = '';
  max_length = 1000;

  mq_text = '';
  mq_active = true;

  constructor(
    private mainService: MarqueeService,
    private route: ActivatedRoute,
    private gs: GlobalService
  ) {
    this.route.queryParams.subscribe(params => {
      if (params['parameter']) {
        try {
          const options = JSON.parse(params['parameter']);
          this.menuid = options.menuid;
          this.type = options.type;
        } catch (e) { }
      }
    });
  }

  ngOnInit() {
    this.menu_record = this.gs.getMenu(this.menuid);
    if (this.menu_record)
      this.title = this.menu_record.menu_name;
    this.GetText();
  }

  GetText() {
    this.loading = true;
    this.ErrorMessage = '';
    const SearchData = { company_code: this.gs.globalVariables.comp_code };
    this.mainService.GetText(SearchData).subscribe(response => {
      this.loading = false;
      const rec = response.record;
      if (rec) {
        this.mq_text = rec.mq_text;
        this.mq_active = rec.mq_active != 'N';
      }
    }, error => {
      this.loading = false;
      this.ErrorMessage = this.gs.getError(error);
      alert(this.ErrorMessage);
    });
  }

  Save() {
    this.ErrorMessage = '';
    if (this.mq_text.length > this.max_length) {
      this.ErrorMessage = 'Text cannot exceed ' + this.max_length + ' characters';
      alert(this.ErrorMessage);
      return;
    }
    this.loading = true;
    const Record: any = {
      mq_comp_code: this.gs.globalVariables.comp_code,
      mq_text: this.mq_text,
      mq_active: this.mq_active ? 'Y' : 'N',
      _globalvariables: this.gs.globalVariables
    };
    this.mainService.Save(Record).subscribe(response => {
      this.loading = false;
      this.ErrorMessage = 'Save Complete';
      this.gs.LoadMarquee();
      alert(this.ErrorMessage);
    }, error => {
      this.loading = false;
      this.ErrorMessage = this.gs.getError(error);
      alert(this.ErrorMessage);
    });
  }

  Close() {
    this.gs.ClosePage('home');
  }
}
