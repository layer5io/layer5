import styled from "styled-components";

const NavigationWrap = styled.header`
  width: 100vw;
  position: sticky;
  z-index: 9999;
  top: 0;
  background-color: ${(props) => props.theme.body};
  transition-property: color, background-color;
  transition-duration: 0.8s;
  transition-timing-function: cubic-bezier(0.2, 0.8, 0.2, 1);
  font-family: "Qanelas Soft", "Open Sans", sans-serif;

  .nav-container {
    display: flex;
    @media (min-width: 912px) and (max-width: 992px) {
      max-width: 850px;
    }
  }
  .meshery-cta {
    z-index: 999;
    position: relative;
    display: flex;
    align-items: center;
    right: -4.5rem;
    top: 1.5rem;
    max-height: 50px;

    #signup {
      margin-right: 10px;
    }
    .avatar-container {
      cursor: pointer;
      width: 2.5rem;
      height: 2.5rem;
      display: flex;
      align-items: center;
      border-radius: 50%;
      background-color: #c5c5c5;
      overflow: hidden;
      border: 2px solid ${(props) => props.theme.primaryColor};
      box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
      &:hover {
        background-color: #ebebeb;
        border: 2px solid ${(props) => props.theme.secondaryColor};
      }
    }

    .avatar-container img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .banner-btn {
      margin-right: 15px;
      white-space: nowrap;
      padding: 0.6rem 0.7rem;
      min-width: 0rem;
      font-weight: 600;
    }
    .default_avatar {
      fill: ${(props) => props.theme.primaryColor};
    }
    .banner-btn.book-a-demo {
      border: 1px solid transparent;
      border-radius: 0.25rem;
      color: ${(props) => props.theme.secondaryColor};
      background: ${(props) => props.theme.grey121212ToWhite};
      transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
      &:hover {
        border: 1px solid ${(props) => props.theme.secondaryColor};
        background-color: transparent;
      }
      &:active {
        color: ${(props) => props.theme.keppelColor};
        border: 1px solid ${(props) => props.theme.keppelColor};
        background-color: transparent;
      }
    }
    a {
      display: flex;
    }

    @media screen and (max-width: 1550px) {
      position: relative;
      right: -4rem;
      top: 1.5rem;
    }
    @media screen and (max-width: 1275px) {
      right: -1.95rem;
      .dark-theme-toggle {
        margin-left: 0.5em;
      }
    }
    @media screen and (max-width: 1215px) {
      right: -1.5rem;
      .dark-theme-toggle {
        margin-left: 0.5em;
      }
      .dropDown {
        margin-left: 3rem;
      }
    }
    @media screen and (max-width: 992px) {
      right: -1rem;
      #signup {
        min-width: 95px;
      }
      #book-a-demo {
        min-width: 95px;
      }
    }
    @media screen and (max-width: 1100px) {
      a {
        display: none;
      }
      .avatar-container {
        margin-left: 0.5em;
        margin-bottom: 3em;
      }
      .dark-theme-toggle {
        margin-left: 0.5em;
        margin-bottom: 3em;
      }
      .dropDown-content {
        left: -3rem;
        right: 3rem;
        top: 2rem;
      }
      .dropDown {
        margin-left: 1rem;
      }
    }
  }
  .navbar-wrap {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
  }
  .mobile-menu-icon {
    display: none;
    color: ${(props) => props.theme.menuColor};
    font-size: 24px;
    transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  .mobile-dropdown {
    display: none;
  }
  .title {
    color: black;
    font-size: 20px;
    font-weight: 600;
  }
  .dropDown {
    float: left;
    transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
    overflow: hidden;
    border-radius: 10px;
    margin-right: 1rem;
    margin-left: 10rem;
  }
  .dropDown-content {
    position: absolute;
    background: ${(props) => props.theme.grey141414ToGreyFAFAFA};
    min-width: 160px;
    box-shadow: rgba(0, 179, 159, 0.5) 0px 5px 10px 1px;
    z-index: 1;
    left: 3rem;
    right: -3rem;
    top: 4.5rem;
    border-radius: 12px;
  }
  .drop-item-icon {
    margin-right: 1rem;
  }
  .drop-item {
    display: flex;
    cursor: pointer;
    color: ${(props) => props.theme.text};
    line-height: 1.5rem;
    font-size: 15px;
  }
  .dropDown-content a {
    float: none;
    color: ${(props) => props.theme.text};
    padding: 12px 16px;
    text-decoration: none;
    text-align: left;
    display: flex;
  }

  .dropDown-content a:hover {
    color: ${(props) => props.theme.menuHoverColor};
  }
  nav {
    ul {
      margin: 0;
      padding: 0;
      list-style: none;
      display: flex;
    }
    a,
    .nav-active {
      position: relative;
      color: ${(props) => props.theme.menuColor};
      display: flex;
      line-height: 1.5rem;
      font-size: 15px;
      transition: 450ms all;
      padding: 0px 20px 0px 20px;
      cursor: pointer;
      transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
      &:before {
        content: "";
        position: absolute;
        left: 20;
        bottom: 0;
        width: 20px;
        height: 1px;
        opacity: 0;
        background: ${(props) => props.theme.menuHoverColor};
        transition: 450ms all;
      }
      &:hover {
        color: ${(props) => props.theme.menuHoverColor};
        &:before {
          opacity: 1;
        }
      }
    }
    a {
      align-items: center;
    }
  }
  .logo {
    margin-top: 8px;

    svg {
      width: 155px;
      .layer5-colorMode_svg__colorMode1 {
        transition: fill 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
        fill: ${(props) => props.theme.whiteToGreen3C494F};
      }
    }
    @media screen and (max-width: 992px) and (min-width: 912px) {
      width: 125px;
    }
  }
  &.scrolled {
    box-shadow: rgba(0, 179, 159, 0.2) 0px 10px 25px;
    .nav {
      .nav-item {
        a {
          color: ${(props) => props.theme.menuColor};
          transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
          &:hover {
            color: ${(props) => props.theme.menuHoverColor};
          }
        }
      }
    }
    .wrap {
      height: 300px;
      margin-top: -34px;
    }
  }
  @media only screen and (min-width: 912px) and (max-width: 992px) {
    .nav {
      margin-left: 1.375rem;
    }
    #book-a-demo,
    #get-started-2 {
      margin: 0;
    }
  }
  @media only screen and (max-width: 1100px) {
    height: auto;
    min-height: 50px;
    padding: 15px 20px;
    .nav {
      margin-top: 7px;
    }
    &.scrolled {
      padding: 15px 20px;
    }
    .navbar-wrap {
      position: static;
      display: flex;
      align-items: center;
    }
    .logo {
      width: 100%;
      display: block;
      margin-top: 7px;
      svg {
        width: 130px;
      }

      img {
        width: 130px;
      }
    }
    .mobile-dropdown-container {
      position: absolute;
      top: auto;
      left: 0;
      height: auto;
      width: 100%;
      padding: 0 10px;
      visibility: hidden;
      opacity: 0;
      transition: 0.3s;
      z-index: 9999;
    }
    .mobile-dropdown {
      position: relative;
      padding: 10px 15px;
      display: block;
      background: ${(props) => props.theme.grey141414ToGreyFAFAFA};
      border: 1px solid ${(props) => props.theme.greyC1C1C1ToGreyB3B3B3}66;
      border-radius: 12px;
      box-shadow: 0px 5px 10px 1px rgba(0, 179, 159, 0.5);
      max-height: calc(100vh - 100px);
      max-height: calc(100dvh - 100px);
      overflow-y: auto;
      scrollbar-width: thin;
      scrollbar-color: ${(props) => props.theme.scrollbarColor} ${(props) => props.theme.body};
      transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    .mobile-dropdown::-webkit-scrollbar {
      border-radius: 3px;
      width: 6px;
    }
    .mobile-dropdown::-webkit-scrollbar-track {
      background-color: ${(props) => props.theme.body};
      border-radius: 3px;
    }
    .mobile-dropdown::-webkit-scrollbar-thumb {
      background-color: ${(props) => props.theme.scrollbarColor};
      border-radius: 3px;
    }
    .expand {
      visibility: visible;
      opacity: 1;
      .mobile-dropdown {
        visibility: visible;
        opacity: 1;
      }
    }

    .mobile-collapsed {
      display: flex;
      flex-direction: column;
    }
    .mobile-menu-icon {
      display: inline-block;
      position: relative;
      cursor: pointer;
      animation: open-icon 0.3s ease-in;
    }
    .mobile-menu-icon.open {
      animation: close-icon 0.3s ease-in;
    }
    @keyframes open-icon {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
      0% {
        transform: scale(0);
      }
      100% {
        transform: scale(1);
      }
    }
    @keyframes close-icon {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
      0% {
        transform: rotate(0deg);
      }
      100% {
        transform: rotate(180deg);
      }
    }
    .mobile-nav-item {
      padding: 1px 0;
      border-bottom: 1px solid
        ${(props) => props.theme.greyC1C1C1ToGreyB3B3B3}33;
      .menu-item {
        font-weight: 600;
        line-height: 2rem;
        font-size: 1.25rem;
      }
      a:before {
        content: none;
      }
    }
    .mobile-nav-item.is-expanded > .mobile-nav-item-header .menu-item,
    .mobile-nav-item.is-expanded
      > .mobile-nav-item-header
      .mobile-submenu-toggle {
      color: ${(props) => props.theme.menuHoverColor};
    }
    .mobile-nav-item-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      min-height: 48px;
    }
    .mobile-nav-item-header > .menu-item {
      flex: 1;
    }
    .mobile-submenu-toggle {
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 44px;
      min-height: 44px;
      padding: 8px;
      border: none;
      background: transparent;
      color: inherit;
      cursor: pointer;
    }
    .mobile-submenu-toggle svg {
      font-size: 28px;
      transition: transform 0.2s ease;
    }
    .mobile-submenu-toggle.is-open svg {
      transform: rotate(180deg);
    }
    .mobile-submenu-toggle:hover,
    .mobile-submenu-toggle:active {
      background: transparent;
      box-shadow: none;
    }
    .mobile-submenu-toggle:focus-visible {
      outline: 2px solid currentColor;
      outline-offset: -2px;
    }
    .mobile-submenu {
      display: block;
      margin: 0 0 8px 6px;
      padding: 0 0 0 14px;
      border-left: 2px solid ${(props) => props.theme.menuHoverColor}66;
    }
    .mobile-cta-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin: 0;
      padding: 14px 0 4px;
      list-style: none;
    }
    .mobile-cta-item a {
      display: block;
      width: 100%;
      padding: 0;
    }
    .mobile-cta-item a:before {
      content: none;
    }
    .mobile-cta-item .appion__btn {
      width: 100%;
      min-height: 52px;
      margin: 0;
      box-sizing: border-box;
    }
    .mobile-cta-item a.mobile-cta-outline {
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      min-height: 52px;
      padding: 0 12px;
      font-size: 16px;
      font-weight: 600;
      text-decoration: none;
      color: ${(props) => props.theme.menuHoverColor};
      border: 2px solid ${(props) => props.theme.menuHoverColor};
      border-radius: 5px;
      transition: 0.3s;
    }
    .mobile-cta-outline:hover {
      color: #ffffff;
      background: ${(props) => props.theme.menuHoverColor};
    }
    .mobile-nav-subitem {
      padding-left: 10px;
      padding-top: 0.4rem;
    }
    .mobile-sub-menu-item {
      font-size: 1.1rem;
    }
    .mobile-sub-action-item {
      font-size: 1.1rem;
      padding-left: 10px;
      padding-top: 0.4rem;
    }
    .mobile-nested-menu {
       font-size: 1.1rem;
       margin-left: 1rem;
    }
  }

  .nav-link-active {
    color: ${(props) => props.theme.menuHoverColor};
    transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
  }

  .anchor:before {
    content: none;
  }
 
  .readmore-btn {
    color: ${(props) => props.theme.lightTextColor};
    display: flex;
    align-items: center;
    transition: all 0.3s linear;
    padding-left: 0px;
    svg {
      margin-left: 0px;
      font-size: 27px;
      transition: all 0.3s linear;
    }
  }
  .dark-theme-toggle {
    /* margin-left: 2rem; */
    visibility: ${(props) =>
  typeof props.theme.DarkTheme === "boolean" ? "visible" : "hidden"};
  }

  .toggle {
    --size: 1.5rem;
    appearance: none;
    cursor: pointer;
    width: var(--size);
    height: var(--size);
    box-shadow: inset calc(var(--size) * 0.33) calc(var(--size) * -0.25) 0;
    border-radius: 999px;
    color: #00b39f;
    transition: all 300ms;
    vertical-align: middle;
  }

  .toggle:checked {
    --ray-size: calc(var(--size) * -0.4);
    --offset-orthogonal: calc(var(--size) * 0.65);
    --offset-diagonal: calc(var(--size) * 0.45);
    transform: scale(0.75);
    color: #3c494f;
    box-shadow: inset 0 0 0 var(--size),
      calc(var(--offset-orthogonal) * -1) 0 0 var(--ray-size),
      var(--offset-orthogonal) 0 0 var(--ray-size),
      0 calc(var(--offset-orthogonal) * -1) 0 var(--ray-size),
      0 var(--offset-orthogonal) 0 var(--ray-size),
      calc(var(--offset-diagonal) * -1) calc(var(--offset-diagonal) * -1) 0
        var(--ray-size),
      var(--offset-diagonal) var(--offset-diagonal) 0 var(--ray-size),
      calc(var(--offset-diagonal) * -1) var(--offset-diagonal) 0 var(--ray-size),
      var(--offset-diagonal) calc(var(--offset-diagonal) * -1) 0 var(--ray-size);
  }

  .toggle {
    z-index: 1;
  }

  .toggle:checked ~ .background {
    --bg: white;
  }

  .toggle:checked ~ .title {
    --color: #fa0;
  }

`;

export default NavigationWrap;