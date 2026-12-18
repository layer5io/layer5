import styled from "styled-components";

const AdventuresWrapper = styled.div`
    background-color:transparent;
    padding: 1.5rem 0.625rem 1rem;
    overflow: hidden;
    h2{
        font-weight: 500;
    }
    h2 span{
        color:${(props) => props.theme.secondaryColor};
    }
    .logo{
        width: 100%;
    }
    .explain {
        padding-top: 0rem;
        text-align: center;
        p { 
            text-align: center;
            color: ${(props) => props.theme.white};
            padding: 0px 3.125rem;
        }
        h2 {
            color: ${(props) => props.theme.white}; 
            line-height: 1.2;
        }
        h1 {
            padding: 1.25rem 0px;
        }
        .cards {
            margin: 0.15rem auto 0 ;
            max-width: 50rem;
            padding: 1.5rem 2rem 0rem 2rem;
            background-color: transparent;
            border-radius: 25px;
            .card {
                width: 100%;
                max-width: 23.8rem;
                min-height: 20rem;
                box-sizing: border-box;
                -webkit-transition: 450ms all;
                transition: 450ms all;
                margin: auto auto 1rem;
                padding: 1.25rem;
                background-color: #1E2117; 
                border-radius: 25px;
                overflow: hidden;
                p {
                    text-align: center;
                    padding: 0px 0px 1px 0px;
                    letter-spacing: 0;
                    font-size: 16px;
                }
                h2 {
                    text-align: center;
                    font-size: 28px;
                    text-transform:uppercase;
                    clear: both;
                    margin-bottom: 0rem;
                    margin-top: 1rem;
                }
                button {
                    display: block;
                    width: 100%;
                    margin: 0.5rem auto 0;
                    padding: 0;
                    cursor: pointer;
                }
                .logo,
                [data-gatsby-image-wrapper] {
                    width: 100%;
                    max-width: 100%;
                    height: auto;
                    border-radius: 12px;
                }
                img {
                    object-fit: contain;
                }
                &:hover,
                &:focus:not(:focus-visible) {
                   outline: none;
                }
                &:hover{
                    transform: translateY(0.03rem);
                    box-shadow: 0 2px 10px #00d3a9;
                }
                }
            }
        }
    }

    button{
        color: #1E2117;
        padding: 0;
        border: 0;
        background: none;
        transition: color 0.25s,border-color 0.25s,transform 0.25s,box-shadow 0.25s;
        cursor: pointer;
    }
    @media only screen and (min-width: 1211px){
        .explain {
            .cards {
                padding: 0;
            }
        }
    }

    @media only screen and (min-width: 768px) and (max-width: 1211px){
        .explain {
            .cards {
                padding: 0; 
                    h2 {
                        font-size: 25px;
                        line-height: 35px;
                    }
                    p {
                        font-size: 15px
                    }
                    .card{
                        max-width:23rem;
                    }
                }
            }
        }
    }
       
    @media only screen and (max-width: 992px){    
        .explain {
            .cards {
                padding: 0;
                .card {
                    max-width:18rem;
                    min-height:18rem;
                    h2 {
                        font-size: 22px;
                        line-height: 32px;
                    }
                    p {
                        font-size: 13px;
                        line-height: 23px;
                    } 
                }
            }
            button {
                padding: 0;
            }
        }
    }
    @media only screen and (max-width: 450px){
        .explain {
            .cards {
                padding: 1rem 1rem 1rem 1rem;
                .card {
                    padding: 0.5rem;
                    h2 {
                        font-size: 25px;
                    }
                    p{
                        font-size: 15px;  
                    }
                }
            }
        }
    }
    @media only screen and (max-width: 375px){
        .explain {
            .cards {
                padding: 1rem .5rem 1rem .5rem;
                h2 {
                    font-size: 22px;
                }
                p{
                    font-size: 13px;  
                }
            }
        }
    } 
`;

export default AdventuresWrapper;
