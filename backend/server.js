import {    createServer   } from 'node:http';

const profile = {
    username: 'Abel',
    profileImage: 'abel.png',
    isActive: true,
    favoriteEpisodes: [1, 3, 5]
}

const episodes = [
    {
        id: 1,
        title: 'The Beginning',
        duration: 620
    },
    {
        id: 2,
        title: 'The Journey',
        duration: 705
    },
    {
        id: 3,
        title: 'Doubt',
        duration: 660
    }
]

const server = createServer(receieveRequestResponse);
server.listen(3000);

function receieveRequestResponse(request, response) {
    response.setHeader('Content-Type', 'application/json');

    if(request.method === 'GET') { 
            if(request.url === '/') {
                response.setHeader('Content-Type', 'text/plain'); 
                response.end('Welcome to the Nocturne Backend!');
            } else if(request.url === '/api/profile') {  
                response.end(JSON.stringify(profile));
            } else if(request.url.startsWith('/api/episodes/')) {
                const split = request.url.split('/');
                if(split.length !== 4) {
                    response.statusCode = 400;
                    response.end('Invalid Episode URL');
                    return;
                }
                const extractId = split[3];
                const idToNumber = Number(extractId);

                if(idToNumber <= 0 || Number.isNaN(idToNumber) || !Number.isInteger(idToNumber)) {
                    response.statusCode = 400;
                    response.end('Invalid episode ID');  
                    return;  
                }
    
                if(request.url === `/api/episodes/${String(idToNumber)}`) {
                    const foundEpisode = episodes.find(function(episode) {
                        return episode.id === idToNumber;  
                    })
                    console.log(foundEpisode);
                    const episodeToString = JSON.stringify(foundEpisode);
                    if(episodeToString) { 
                        response.statusCode = 200;
                        response.setHeader('Content-Type', 'application/json');
                        response.end(episodeToString);
                    } else if(foundEpisode === undefined) { 
                        response.statusCode = 404; 
                        response.setHeader('Content-Type', 'text/plain');
                        response.end('Episode not found');
                    }
                
             } else {
                response.statusCode = 400;
                response.end('Invalid episode URL'); 
             } 
            } else if(request.url === '/api/episodes') {
                response.statusCode = 200;
                response.setHeader('Content-Type', 'application/json');
                const episodeObjectString = JSON.stringify(episodes);
                response.end(episodeObjectString);
            } else { 
                response.statusCode = 404; 
                response.setHeader('Content-Type', 'text/plain');
                response.end('Route not found');
            }
            

    } else if(request.method === 'POST') {  
        response.setHeader('Content-Type', 'text/plain');
        
             if(request.url === '/api/profile') {
                let body = '';
                request.on('data', function(incomingData) {
                body += incomingData;
            });
        
                request.on('end', function() {
                console.log(body);
                try {
                    response.setHeader('Content-Type', 'application/json');
                    const newProfile = JSON.parse(body);
                    const result = {
                        message: 'Profile received successfully',
                        username: newProfile.username
                    }
                    profile.username = newProfile.username;
                    const toString = JSON.stringify(result);
                    console.log(newProfile.username);
                    response.end(toString);
                } catch(error) {
                    response.setHeader('Content-Type', 'text/plain');
                    response.statusCode = 400;
                    response.end('Invalid JSON');
                }
            });
        
    } else if(request.url === '/api/episodes') {
        response.setHeader('Content-Type', 'text/plain');
        let accumData = '';
        request.on('data', function(data) {
            accumData += data;
        })
        request.on('end', function() {
            try {
                const parsedData = JSON.parse(accumData);
                console.log(parsedData);
                if(typeof parsedData !== 'object' || parsedData === null || Array.isArray(parsedData)) {
                    response.statusCode = 400;
                    response.end('Invalid episode data');
                    return;
                }
                if(typeof parsedData.title !== 'string' || !Number.isInteger(parsedData.duration) || Number(parsedData.duration) <= 0) {
                    response.statusCode = 400;
                    response.end('Invalid episode data');
                    return;
                } else {
                    const trimmedTitle = parsedData.title.trim();
                    if(trimmedTitle === '') { 
                        response.statusCode = 400;
                        response.end('Invalid episode data');
                        return;
                    } else {
                        const grabIds = episodes.map(function(episode) {
                            return episode.id;
                        })
                        const highestId = Math.max(...grabIds);
                        let generatedId = highestId + 1;
                        if(episodes.length === 0) {
                            generatedId = 1;
                        }
                        const newEpisode = {
                            id: generatedId,
                            title: trimmedTitle,
                            duration: parsedData.duration
                        }
                        episodes.push(newEpisode);
                        response.statusCode = 201;
                        response.setHeader('Content-Type', 'application/json');
                        const serialized = JSON.stringify(newEpisode);
                        console.log('Generated episode ID:' + generatedId);
                        response.end(serialized);
                    }
                }
            } catch(error) {
                response.statusCode = 400;
                response.end('Invalid JSON');
            }
        })
    } else {
        response.setHeader('Content-Type', 'text/plain');
        response.statusCode = 404;
        response.end('Route not found'); 
        }
    
    } else if(request.method === 'PATCH') {
        if(request.url === '/api/profile') {
            let body = '';
            response.setHeader('Content-Type', 'application/json');
            response.statusCode = 200;
            request.on('data', function(dataReceived) {
                body += dataReceived;
            })
            request.on('end', function() {
                try {
                    const parsedData = JSON.parse(body);
                    const result = {
                        message: 'Profile image updated successfully',
                        profileImage: parsedData.profileImage
                    }
                    const toString = JSON.stringify(result)
                    profile.profileImage = parsedData.profileImage;
                    response.end(toString);
                } catch(error) {
                    response.setHeader('Content-Type', 'text/plain');
                    response.statusCode = 400;
                    response.end('Invalid JSON');
                }

            })
        } else if(request.url.startsWith('/api/episodes/')) {
            response.setHeader('Content-Type', 'text/plain');
            response.statusCode = 200;
            response.end('Episode PATCH route reached');
        } else {
            response.setHeader('Content-Type', 'text/plain');  
            response.statusCode = 404;
            response.end('Route not found');
        }
    } else if(request.method === 'DELETE') {
        response.setHeader('Content-Type', 'text/plain');
        if(request.url === '/api/profile') {
            response.statusCode = 200;
            delete profile.username;
            delete profile.profileImage;
            delete profile.isActive;
            delete profile.favoriteEpisodes;
            response.end('Profile deleted successfully');
        } else {
            response.statusCode = 404;
            response.end('Route not found');
        }
    }
}
