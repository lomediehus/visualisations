//make it possible to console log with c(tobelogged)
const c = console.log.bind(document);

// Get one favicon for localhost and another for github pages
let host = window.location.host;
if (host.includes("github")) {
  document.querySelector("link[rel='shortcut icon']").href = "../ka_assets/favicon2.ico";
  c("Jag hittade den! Den var på github!")
}

let date = new Date("2026-01-01");

var cirkeldata;
// var loader = document.getElementById("loader");
let showAllYears = false;
let currentResult = [];
var svg;
var projection;
var radius;

//Create a tooltip, hidden at the start
var tooltip = d3.select("body").append("div").attr("class","tooltip BodyImage-caption");

//Show tooltip
function showTooltip(d) {
    moveTooltip(); 
    tooltip.style("display","block")
    .text(d.ort);
  }
  
//Move the tooltip to track the mouse
function moveTooltip() {
  // tooltip.style("top",(d3.event.pageY+tooltipOffset.y)+"px")
  tooltip.style("top",(d3.event.pageY-40)+"px")
  // .style("left",(d3.event.pageX+tooltipOffset.x)+"px");
  .style("left",(d3.event.pageX-30)+"px");
}
  
//Hide tooltip
function hideTooltip() {
  tooltip.style("display","none");
}

function checkDatesCategories(item){
  let date;
    if (showAllYears) {
    // Show 2024-2026
    date = new Date("2024-01-01");
  } else {
    // Show only 2026
    date = new Date("2026-01-01");
  }
  const category = null;
  const dateMatches = date ? item.datum > date : true;
  const categoryMatches = category ? item.kategori === category : true;  
  return dateMatches && categoryMatches;
}

function updateCircles(newData) {
  d3.selectAll("circle").remove();
  
  svg
    .selectAll("myCircles")
    .data(newData)
    .enter()
    .append("circle")
    .attr("cx", function(d){ return projection([d.long, d.lat])[0] })
    .attr("cy", function(d){ return projection([d.long, d.lat])[1] })
    .attr("r", radius)
    .attr("class", function(d){
      switch (d.kategori) {
        case "arbetskläder":
          return "cirkel blue";
        case "arbetsskor":
          return "cirkel blue";
        case "arbetstid":
          return "cirkel green";
        case "dygnsvila":
          return "cirkel lila";
        case "schema":
          return "cirkel pink";
        case "minutstyrning":
          return "cirkel pink";
        case "utbildning":
          return "cirkel orange";
        case "yrkesbevis":
          return "cirkel orange";
        case "språkproblem":
          return "cirkel darkgreen";
        case "arbetsvillkor":
          return "cirkel darkgreen";
        case "lön":
          return "cirkel turkos";
        case "trygghet":
          return "cirkel gray";
        default:
          return "cirkel";
      }
    })
    .attr("stroke", "#ffffff")
    .attr("stroke-width", 0.5)
    .on("click", function(d,i) {
      clicked(d,i, d3.event)
    })
    .on("mouseover", function(d) {
      showTooltip(d)
    })
    .on("mouseout", function(d) {
      hideTooltip()
    });
}

function close(){
  kartpopup.style.display = "none";
  overlay.style.display = "none";
  //Take away class "spin". The class "spin" is added when the wheel is clicked, and it spins only once when the class is added.  You must remove it on close, so it can be added again. 
  // Also take away class "noclick". It is added in the click function so you can't click it again while the wheel spins.
  d3.select("#hjulimg")
    .classed("spin", false)
    .classed("noclick", false);
  //Get all cirkels, turn them into an array and remove the "pulse" class
  let cirklar = document.getElementsByClassName("cirkel");
  cirklar = [...cirklar];
  cirklar.forEach(function(item, index) {
    item.classList.remove("pulse")
    })
}
  
function clicked(d,i, event = d3.event) {
  
  // var clickedCirle = d3.select(this).select("cirlce");
  // clickedCirle.style.fill = "red";

  //get the height and width of the svg as it is rendered at the moment
  let bbcl= document.getElementById("svgel").getBoundingClientRect();
  let svgHeight = bbcl.height;
  let svgWidth = bbcl.width;
  
  let x;
  
  //The x position is related to the width of the svg on large screens, and has a static position on small screens.
  (svgWidth >= 500) ? x = svgWidth/5 : x=10;
  
  //maxY is related to the svg height. y is first declared as the vertical position of the clicked point, then changed to the lowest value of maxY and the clickpoint.
  let maxY = svgHeight - 300;
  let y = event.pageY;
  y = Math.min(y, maxY);

  kartpopup.style.left = x + "px";
  kartpopup.style.top = y + "px";


  kartpopup.style.display = "block";
  overlay.style.display = "block";
  
  let markup = `
    <div id="kartpopuprubbe" class="u-textMeta fet">${d.ort}</div>
    <div id="kartpopuptext" class="u-textMetaDeca"><img id="artikelbild" width="300" src="${d.bildurl}">${d.rubrik}</div>
    ${(() => {
      if (d.url != "") {
        return `
        <a id="kartpopuplink" class="u-textMeta link" target="blank" href="${d.url}">Läs mer här!</a>
        `
      }
      else {
        return`
        `
      }
    })()}
    <div class="close"><img id="closex" class="closex" src="../arbetet_assets/img/closex_svart.png"></img></div>
    `
  
  kartpopup.innerHTML = markup;

  overlay.addEventListener("click", function(){
    close()
    })
  closex.addEventListener("click", function() {
      close();
   })  
  }

document.addEventListener("DOMContentLoaded", function() {
    var w = 264;
    var h = 470;
    svg = d3.select('div#kartdiv').append('svg').attr("preserveAspectRatio", "xMinYMin meet").attr("id","svgel").attr("viewBox", "0 0 " + w + " " + h).classed("svg-content", true);
    projection = d3.geoConicEqualArea()
        .scale(1800)
        .center([16.382656313727672,62.34103687152436]) //projection center
        .parallels([55.327583999999995,69.059967]) //parallels for conic projection
        .rotate([343.6173436862723]) //rotation for conic projection
        // .translate([w*1.245, h/2.4]) //translate to center the map in view;
        //Bannerkod: Nedan vertikala placering är justerad för att passa bannern
        .translate([w*1.245, h/2.4]) //translate to center the map in view;
    var bana = d3.geoPath().projection(projection);
    var map = d3.json("sverige.geojson");
    var windowWidth = window.innerWidth;
    //circle radius should be a bit bigger on small screens (since you use small screens with your fat fingers)
    radius = windowWidth > 500 ? 5 : 7;

    Promise.all([map]).then(function(values) {
        svg.selectAll("path")
            .data(values[0].features)
            .enter()
            .append("path")
            // .attr("class", "semitransparent")
            .attr("fill", "#87b8b8")
            .attr("d", bana)
            .attr("class","shadow")
   
        //Nesting the circle-drawing to ensure they are drawn after the map is drawn.
        var datafile = d3.json("framgang.json");

        // var datafile = d3.json("framgang.json?t=" + new Date().getTime());
        function cirklarna(){
          c("kör cirklarna")
          Promise.all([datafile]).then(function(values) {
            cirkeldata = values[0];          
            cirkeldata.forEach(function(d) {
                d.long = +d.long;
                d.lat = +d.lat;
                d.datum = new Date(d.datum);
                d.kategori = d.kategori.trim();
            });

            //the datafile items that match the date criteria in function checkDates
            const result = cirkeldata.filter(checkDatesCategories);
            currentResult = result;

            // Bannerkod: Banner animation

            // Function to get the three items with the latest dates
            function getLatestThreeItems(data) {
              // Make sure all items have proper Date objects
              const dataWithDates = data.map(item => ({
                ...item,
                datum: new Date(Date.parse(item.datum))
              }));
              
              // Sort by date in descending order (latest first)
              const sortedByDate = dataWithDates.sort((a, b) => b.datum - a.datum);
              
              // Return the first three items (latest dates)
              return sortedByDate.slice(0, 3);
            }
                        
            // Example usage:
            const latestThree = getLatestThreeItems(cirkeldata);
            c("Latest three items:", latestThree);


            // Animation thingies for the banner
            const boxes = gsap.utils.toArray(".box");

            boxes.forEach((box, index) => {
              c(latestThree[index]);
              c(`Box ${index + 1} text:`, box.textContent);
              box.textContent = latestThree[index] ? latestThree[index].kortrubrik : `text${index + 1}`;
              box.addEventListener("click", event => {
                clicked(latestThree[index], index, event);
              });
            })

            if (boxes.length) {
              const centerX = (box) => (window.innerWidth - box.offsetWidth) / 2;
              const startX = () => window.innerWidth + 40;
              const exitX = (box) => -box.offsetWidth - 40;
              const tl = gsap.timeline({ repeat: -1 });

              // Ensure all boxes start outside the viewport on the right.
              gsap.set(boxes, { x: startX(), autoAlpha: 1 });

              boxes.forEach((box) => {
                tl.set(box, { x: startX() })
                  .to(box, {
                    x: centerX(box),
                    duration: 1,
                    ease: "power2.out"
                  })
                  .to(box, { duration: 0.7 })
                  .to(box, {
                    x: exitX(box),
                    duration: 1,
                    ease: "power2.in"
                  });
              });
            }

            //get img urls to preload them
            const imageUrls = [];      
            result.forEach(function(item) {        
              imageUrls.push(item.bildurl)
            })

            function preloadImages(urls) {
              urls.forEach(url => {
                  const img = new Image();  // Create new Image object
                  img.src = url;            // Set the src to the image URL
              });
            }           
          
            // Call the function to preload the images when your page loads
            window.onload = function() {
                preloadImages(imageUrls);
            };

            //Add thecircles, give them the class "cirkel" and a class for color depending on the value of d.kategori
            svg
            .selectAll("myCircles")
            .data(result)
            // .data(values[0])
            .enter()
            .append("circle")
            .attr("cx", function(d){ return projection([d.long, d.lat])[0] })
            .attr("cy", function(d){ return projection([d.long, d.lat])[1] })
            .attr("r", radius)
            .attr("class", function(d){

              // Debug: log the kategori value
            if (d.ort === "Kristinehamn") {
              c("Kristinehamn kategori:", d.kategori);
              c("Kristinehamn kategori length:", d.kategori.length);
              c("Kristinehamn kategori charCodes:", Array.from(d.kategori).map(c => c.charCodeAt(0)));
            }

              switch (d.kategori) {
                case "arbetskläder":
                  return "cirkel blue";
                case "arbetsskor":
                  return "cirkel blue";
                case "arbetstid":
                  return "cirkel green";
                case "dygnsvila":
                  return "cirkel lila";
                case "schema":
                  return "cirkel pink";
                case "minutstyrning":
                  return "cirkel pink";
                case "utbildning":
                  return "cirkel orange";
                case "yrkesbevis":
                  return "cirkel orange";
                case "språkproblem":
                  return "cirkel darkgreen";
                case "arbetsvillkor":
                  return "cirkel darkgreen";
                case "lön":
                  return "cirkel turkos";
                case "trygghet":
                  return "cirkel gray";
                default:
                  return "cirkel";
              }

            })
            .attr("stroke", "#ffffff")
            .attr("stroke-width", 0.5)
            // .attr("class", "cirkel")
            .on("click", function(d,i) {
              clicked(d,i, d3.event)
            })
            .on("mouseover", function(d) {
              showTooltip(d)
              })
            .on("mouseout", function(d) {
            // d3.select(this).attr("r", 5).style("fill", "#d00f00");
            hideTooltip()
            });

            // Add text above the circle with "ort": "Sverige"
            var specificCircle = result.filter(function(d) { return d.ort === "Sverige"; })[0];

            // if (specificCircle) {
            //   svg
            //     .append("text")
            //     .attr("x", function() {
            //       return projection([specificCircle.long, specificCircle.lat])[0] + 150;
            //     })
            //     .attr("y", function() {
            //       return projection([specificCircle.long, specificCircle.lat])[1] - radius - 5; // Adjust the position above the circle
            //     })
            //     .attr("text-anchor", "start")
            //     .text("Hela landet")
            //     .attr("class", "sverige u-textMetaDeca"); // Add a class for styling if needed
            // }




            //Get the elements with class "checkbox", they are defined in the html file. Assign their value to the var "value"            
            d3.selectAll(".checkbox").on("click", function(){
              var value = this.value;
              //Show or hide the circles depending on the value of "value"
              d3.selectAll(".cirkel").each(function(d,i) {
                //Get the checkbox "Se alla", by selecting the first element with the class 'red'. Remove the class 'inactive'
                d3.select(".red").classed("inactive", false)
                if (value === "alla") {
                  d3.selectAll(".cirkel").style("visibility", "visible")
                  //Get the checkbox "Se alla", by selecting the first element with the class 'red'. Add the class 'inactive'  
                  d3.select(".red").classed("inactive", true)
                }
                if (value === d.kategori) {
                  this.style.visibility = "visible";
                }
                else {
                  this.style.visibility = "hidden";
                }
              })
              
              // Handle toggle_ar button click
              if (this.id === 'toggle_ar') {
                showAllYears = !showAllYears;
                c("toggled showAllYears to:", showAllYears);
                c("cirkeldata length:", cirkeldata.length);
                const newResult = cirkeldata.filter(checkDatesCategories);
                c("newResult length:", newResult.length);
                currentResult = newResult;
                updateCircles(newResult);
                
                // Update text above button
                const toggleArText = document.getElementById('toggle_ar_text');
                // Update button text
                const toggleArButton = document.getElementById('toggle_ar');
                if (showAllYears) {
                  toggleArText.textContent = "Nu visas alla år.";
                  toggleArButton.textContent = "Visa 2026";
                } else {
                  toggleArText.textContent = "Nu visas år 2026.";
                  toggleArButton.textContent = "Visa alla år";
                }
              }
            })

            d3.select("#hjulimg").on("click", function() {
              document.getElementById("hjulljud").play()
              //Get a random number within the lengt of the cirkeldata array
              let slumpsiffra = Math.floor(Math.random()*result.length)
              //Wheel spins one round when the class is added
              this.classList.add("spin")
              //Add class "noclick"  to prevent user from clicking more than once (otherwise shows popupwindow every time it's clicked). Class is removed in the "close" function, then you can click again.
              this.classList.add("noclick")
              //the item in the cirkeldata that corresponds to the chosen random number
              let selectedData = result[slumpsiffra];

              // Identify the circle with the corresponding data
              let selectedCircle = d3.selectAll("circle") 
                .filter(function(d) {
                    //d represents the data bound to each circle
                    return d === selectedData;
                });

    
              setTimeout(function() {
                clickedSpinner(result[slumpsiffra]);
                selectedCircle.classed("pulse", true); 
            }, 1800);


            function clickedSpinner(d,i) {
         
            //manuell position eftersom jag inte kan få klick-position in i timer-funktionen
            var x = 10;
            var y = 150;
            kartpopup.style.left = x + "px";
            kartpopup.style.top = y + "px";
            kartpopup.style.display = "block";
            overlay.style.display = "block";
          
            let markup = `
              <div id="kartpopuprubbe" class="u-textMeta fet">${d.ort}</div>
              <div id="kartpopuptext" class="u-textMetaDeca"><img width="300" src="${d.bildurl}">${d.rubrik}</div>
              ${(() => {
                if (d.url != "") {
                  return `
                  <a id="kartpopuplink" class="u-textMeta link" target="blank" href="${d.url}">Läs mer här!</a>
                  `
                }
                else {
                  return`
                  `
                }
              })()}
              <div class="close"><img id="closex" class="closex" src="../arbetet_assets/img/closex_svart.png"></img></div>
              `
            
              kartpopup.innerHTML = markup;
          
              overlay.addEventListener("click", function(){
                  close()
          
              })
              closex.addEventListener("click", function() {
                close()
              })
            }

              
            }); 

      })
        }
     
      informHeight();
      // Show and position the radiobuttons only after kartdiv has a non-zero height
      // Only show the radiobuttons after SVG/layout is ready
      const radiobuttons = document.getElementById('radiobuttons');
      if (radiobuttons) {
        setTimeout(function() {
          radiobuttons.style.display = 'block';
          radiobuttons.style.position = 'static'; // Ensure normal flow
          radiobuttons.style.left = '';
          radiobuttons.style.right = '';
          radiobuttons.style.bottom = '';
          radiobuttons.style.width = '';
          radiobuttons.style.zIndex = '';
          informHeight();
        }, 500); // Delay in milliseconds
      }
      
      cirklarna();
});

});

const arsknapp = document.getElementById('toggle_ar');
const toggleArText = document.getElementById('toggle_ar_text');



const body = document.querySelector('body');
  // Ensure #kartdiv always matches the SVG's height, even if SVG is absolutely positioned
  function setKartdivHeightToSVG() {
    const kartdiv = document.getElementById('kartdiv');
    const svg = kartdiv ? kartdiv.querySelector('svg') : null;
    if (kartdiv && svg) {
      const svgRect = svg.getBoundingClientRect();
      kartdiv.style.height = svgRect.height-5 + 'px';
    }
  }

  // Run after SVG is created and on window resize
  document.addEventListener('DOMContentLoaded', function() {
    setTimeout(setKartdivHeightToSVG, 10); // Delay to ensure SVG is rendered
    window.addEventListener('resize', setKartdivHeightToSVG);
  });




