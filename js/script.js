console.log('lets write JavaScript');
let currentSong= new Audio();
let songs;
let currFolder;
  //Play the first song
    // var audio = new Audio(songs[0]);
    // audio.play();

    // audio.addEventListener("loadeddata",() => {
    //     let duration = audio.duration;
    //     console.log(audio.duration,audio.currentSrc,audio.currentTime);
    //     //The duration variable now holds the duration(in seconds)
    //     //of the audio clip
        
    // })


function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00"; // Default fallback for invalid input
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    
    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(remainingSeconds).padStart(2, '0');
    
    return `${formattedMinutes}:${formattedSeconds}`;
}

async function getSongs(folder){
    currFolder = folder;
    let a = await fetch(`http://127.0.0.1:5500/${folder}/`);
    let response = await a.text();
    //console.log(response);
    let div = document.createElement("div")
    div.innerHTML = response;
    let as = div.getElementsByTagName("a");
    songs=[];
    for (let index = 0; index < as.length; index++) {
        const element = as[index];
        if (element.href.endsWith(".mp3")) {
            songs.push(element.href.split(`/${folder}/`)[1])
        }
        
    }
    //Show all the songs in the playlist
    let songUL = document.querySelector(".songList").getElementsByTagName("ul")[0]
    songUL.innerHTML = "";
    for (const song of songs) {
        songUL.innerHTML = songUL.innerHTML + `<li>
                            <img class="invert" src="img/music.svg" alt="">
                            <div class="info">
                                <div>${song.replaceAll("%20"," ")}</div>
                                <div>Saadiya</div>
                            </div>
                            <div class="playnow">
                                <span>Play Now</span>
                                <img src="img/play.svg" alt="" class="invert">
                            </div>
                    </li>`;
    }

    //Attach an event listener to each song
    Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach(e=>{
        e.addEventListener("click", element=>{
            // console.log(e.querySelector(".info").firstElementChild.innerHTML);
            // playMusic(e.querySelector(".info").firstElementChild.innerHTML);
            console.log(e.getElementsByTagName("div")[1].innerHTML);
            playMusic(e.getElementsByTagName("div")[1].innerHTML)
        })
        
    })
    return songs;
    
}

const playMusic = (track, pause=false)=>{
    // let audio = new Audio("/songs/" + track)
    // audio.play();
    currentSong.src = `/${currFolder}/` + track
    if(!pause){
        currentSong.play();
        play.src="img/pause.svg";
    }
    
    document.querySelector(".songinfo").innerHTML = decodeURI(track);
    document.querySelector(".songtime").innerHTML="00:00/00:00"

}

async function displayAlbums() {
    let a = await fetch(`http://127.0.0.1:5500/songs/`);
    let response = await a.text();
    let div = document.createElement("div")
    div.innerHTML = response;
    let anchors = div.getElementsByTagName("a")
    
    let cardContainer= document.querySelector(".cardContainer");
    //console.log(anchors);
    let array = Array.from(anchors)
    for (let index = 0; index < array.length; index++) {
        const e = array[index];
        //console.log(e.href);
        if(e.href.includes("/songs/")){
            // console.log(e.href);
            let folder = e.href.split("/").slice(-1)[0];
            //Get the metadata of the folder
            let a = await fetch(`http://127.0.0.1:5500/songs/${folder}/info.json`);
            let response = await a.json();
            //console.log(response);
            cardContainer.innerHTML= cardContainer.innerHTML + `<div data-folder="${folder}" class="card">
                        <div class="play">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 38 38" width="38" height="38">
                                <circle cx="19" cy="19" r="18" fill="#1fdf64"/>
                                <path d="M26.8906 19.846C26.5371 21.189 24.8667 22.138 21.5257 24.0361C18.296 25.8709 16.6812 26.7884 15.3798 26.4196C14.8418 26.2671 14.3516 25.9776 13.9562 25.5787C13 24.6139 13 22.7426 13 19C13 15.2574 13 13.3861 13.9562 12.4213C14.3516 12.0224 14.8418 11.7329 15.3798 11.5804C16.6812 11.2116 18.296 12.1291 21.5257 13.9639C24.8667 15.862 26.5371 16.811 26.8906 18.154C27.0365 18.7084 27.0365 19.2916 26.8906 19.846Z" fill="black"/>
                            </svg>

                        </div>
                        <img src="/songs/${folder}/cover.jpg" alt="">
                        <h2>${response.title}</h2>
                        <p>${response.description}</p>
                    </div>`
        }
    }

    //Load the playlist whenever card is clicked
    Array.from(document.getElementsByClassName("card")).forEach(e=>{
        //console.log(e);
        e.addEventListener("click", async item=>{
            //console.log(item,item.currentTarget.dataset);
            songs = await getSongs(`songs/${item.currentTarget.dataset.folder}`);
            playMusic(songs[0]);
        })
    })
    
}

async function main() {
    //Get the list of all the songs
   await getSongs("songs/ncs");
   playMusic(songs[0], true)


   //Display all the albums on the page
    displayAlbums();

    //Attach an event listener to play, next and previous
    play.addEventListener("click", ()=>{
        if(currentSong.paused){
            currentSong.play();
            play.src="img/pause.svg";
        }
        else{
            currentSong.pause();
            play.src="img/play.svg";
        }
    })

    //Listen for timeUpdate event
    currentSong.addEventListener("timeupdate", ()=>{
        //console.log(currentSong.currentTime, currentSong.duration);
        document.querySelector(".songtime").innerHTML = `${
            secondsToMinutesSeconds(currentSong.currentTime)
        }/${
            secondsToMinutesSeconds(currentSong.duration)
        }`
        document.querySelector(".circle").style.left = (currentSong.
            currentTime/currentSong.duration) * 100 + "%";
        
    })

    //Add an event listener to seekbar
    document.querySelector(".seekbar").addEventListener("click",(e)=>{
        let percent = (e.offsetX/e.target.getBoundingClientRect().width)*100;
        document.querySelector(".circle").style.left= percent + "%";
        currentSong.currentTime = ((currentSong.duration)* percent)/100;
    })

    //Add an event listener for hamburger
    document.querySelector(".hamburger").addEventListener("click", ()=>{
        document.querySelector(".left").style.left="0";
    })

     //Add an event listener for close button
    document.querySelector(".close").addEventListener("click", ()=>{
        document.querySelector(".left").style.left="-120%";
    })

    //Add an event listener to previous
    previous.addEventListener("click",()=>{
        //console.log(currentSong);
        let index = songs.indexOf(currentSong.src.split("/").slice(-1) [0])
        //console.log(songs, index);
        if((index-1) >= 0){
            playMusic(songs[index-1])
        }
        
    })

    //Add an event listener to next
    next.addEventListener("click", ()=>{
        console.log('next clicked');
        let index = songs.indexOf(currentSong.src.split("/").slice(-1) [0])
        // console.log(songs, index);
        // console.log(currentSong);
        // console.log(currentSong.src);
        // console.log(currentSong.src.split("/"));
        // console.log(currentSong.src.split("/").slice(-1));
        // console.log(currentSong.src.split("/").slice(-1) [0]);
        if((index+1) < songs.length){
            playMusic(songs[index+1])
        } 
    })

    //Add an event to volume
    document.querySelector(".range").getElementsByTagName("input")[0]
    .addEventListener("change", (e)=>{
        //console.log("Setting volume to", e.target.value,"/ 100");
        currentSong.volume = parseInt(e.target.value)/100;
    })

    //Add an event listener to mute the track
    document.querySelector(".volume>img").addEventListener("click", e=>{
        // console.log(e.target);
        // console.log("changing", e.target.src);
        if(e.target.src.includes("volume.svg")){
            e.target.src = e.target.src.replace("volume.svg", "mute.svg")
            currentSong.volume = 0;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 0;
        }
        else{
            e.target.src = e.target.src.replace("mute.svg", "volume.svg")
            currentSong.volume = .10;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 10;
        }
        
    })

}

main();