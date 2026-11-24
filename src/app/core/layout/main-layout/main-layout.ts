import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from '../navbar/navbar';
import { SearchBar } from '../search-bar/search-bar';
import { Footer } from '../footer/footer';

@Component({
  selector: 'sg-main-layout',
  imports: [RouterOutlet, Navbar, SearchBar, Footer],
  templateUrl: './main-layout.html',
})
export class MainLayout {}
