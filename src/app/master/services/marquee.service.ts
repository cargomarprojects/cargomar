import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class MarqueeService {

    constructor(
        private http2: HttpClient,
        private gs: GlobalService) {
    }

    GetText(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Marquee/GetText', SearchData, this.gs.headerparam2('authorized'));
    }

    Save(Record: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Marquee/Save', Record, this.gs.headerparam2('authorized'));
    }

}
