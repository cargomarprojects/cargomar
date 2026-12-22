
import { Injectable } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { Costingm, iConsoleCostingModel, initialStateConsoleCosting } from '../models/costing';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class ConsoleCostingService {

private screen_id = '';
    private screen_type = '';
    public state: iConsoleCostingModel = { ...initialStateConsoleCosting };

    constructor(
        private http2: HttpClient,
        private gs: GlobalService) {
    }

    public init(_screen_id: string, _screen_type: string) {
      this.screen_id = _screen_id;
      this.screen_type = _screen_type;
      this.loadState();
    }

    private loadState() {
      if (this.gs.appStates[this.screen_id])
        this.state = this.gs.appStates[this.screen_id];
      else {
        this.state = { ...initialStateConsoleCosting };
        this.state.Initialized = false;
        this.state.from_date = this.gs.globalData.cost_sea_fromdate;
        this.state.to_date = this.gs.globalData.cost_sea_todate;

        this.gs.appStates[this.screen_id] = this.state;
      }
    }

    List(SearchData : any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Costing/ConsoleCosting/List', SearchData, this.gs.headerparam2('authorized'));
    }

    GetRecord(SearchData: any) {
        
      return this.http2.post<any>(this.gs.baseUrl + '/api/Costing/ConsoleCosting/GetRecord', SearchData, this.gs.headerparam2('authorized'));

    }


    Process(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Costing/ConsoleCosting/Process', SearchData, this.gs.headerparam2('authorized'));
    }



    Save(Record: Costingm ) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Costing/ConsoleCosting/Save', Record, this.gs.headerparam2('authorized'));
    }
   
    LoadDefault(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Costing/ConsoleCosting/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
    }

    PrintNote(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Costing/ConsoleCosting/PrintNote', SearchData, this.gs.headerparam2('authorized'));
    }

    DeleteRecord(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Costing/Costing/DeleteRecord', SearchData, this.gs.headerparam2('authorized'));
    }
    GenerateCostingDet(Record: Costingm) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Costing/ConsoleCosting/GenerateCostingDet', Record, this.gs.headerparam2('authorized'));
    }
    GenerateXmlCostingInvoice(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Xml/XmlEdi/GenerateXmlCostingInvoice', SearchData, this.gs.headerparam2('authorized'));
    }
    GenerateInvoice(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Accounts/Report/GenerateInvoice', SearchData, this.gs.headerparam2('authorized'));
    }
}

